import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { RequestStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { withSpan } from '../telemetry/otel';
import { CreateRequestDto } from './dto/create-request.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { QueryRequestsDto } from './dto/query-requests.dto';
import { RoutingService } from './routing.service';
import { RequestsRepository } from './requests.repository';

@Injectable()
export class RequestsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly routing: RoutingService,
    private readonly repo: RequestsRepository,
  ) {}

  async create(dto: CreateRequestDto, user?: AuthUser) {
    return withSpan('requests.create', { category: dto.category }, async () => {
      const department = await this.routing.resolveDepartmentForCategory(dto.category);
      const wardId = await this.routing.resolveWardByCoordinates(dto.latitude, dto.longitude);
      const severity = dto.severity ?? 'MEDIUM';
      const slaDueAt = this.routing.computeSlaDueAt(
        department?.slaDefaultHours ?? 48,
        severity,
      );

      const created = await this.prisma.$transaction(async (tx) => {
        const total = await tx.serviceRequest.count();
        const trackingCode = this.routing.generateTrackingCode(total + 1);
        const initialStatus = department ? RequestStatus.TRIAGED : RequestStatus.SUBMITTED;

        const record = await tx.serviceRequest.create({
          data: {
            trackingCode,
            title: dto.title.trim(),
            description: dto.description.trim(),
            category: dto.category,
            severity,
            status: initialStatus,
            latitude: dto.latitude,
            longitude: dto.longitude,
            address: dto.address.trim(),
            photoUrl: dto.photoUrl,
            wardId,
            departmentId: department?.id ?? null,
            reporterId: user?.id ?? null,
            reporterName: dto.reporterName.trim(),
            reporterEmail: dto.reporterEmail.toLowerCase(),
            slaDueAt,
          },
        });

        await tx.caseEvent.create({
          data: {
            requestId: record.id,
            actorId: user?.id ?? null,
            actorRole: user?.role ?? 'CITIZEN',
            eventType: 'CREATED',
            summary: department
              ? `Request submitted and auto-routed to ${department.name}`
              : 'Request submitted to municipal intake queue',
            isPublic: true,
          },
        });

        return record;
      });

      await this.repo.setSpatialPoint(created.id, dto.longitude, dto.latitude);
      await this.redis.del('civicos:analytics:summary');
      return this.repo.findById(created.id);
    });
  }

  async findAll(query: QueryRequestsDto) {
    return this.repo.findMany(query);
  }

  async findPublicBoard() {
    return this.repo.findPublicBoard();
  }

  async findByTrackingCode(trackingCode: string) {
    const found = await this.repo.findByTrackingCode(trackingCode);
    if (!found) {
      throw new NotFoundException(`No case found for tracking code ${trackingCode}`);
    }
    const { reporterEmail: _hidden, ...publicCase } = found;
    return publicCase;
  }

  async findOne(id: string) {
    const found = await this.repo.findById(id);
    if (!found) {
      throw new NotFoundException(`Service request ${id} not found`);
    }
    return found;
  }

  async update(id: string, dto: UpdateRequestDto, actor: AuthUser) {
    const existing = await this.findOne(id);
    if (
      existing.status === RequestStatus.CLOSED ||
      existing.status === RequestStatus.REJECTED
    ) {
      throw new ConflictException(`Service request is already in terminal status ${existing.status}`);
    }
    const resolvedAt =
      dto.status === RequestStatus.RESOLVED || dto.status === RequestStatus.CLOSED
        ? existing.resolvedAt ?? new Date()
        : existing.resolvedAt;

    const updated = await this.prisma.$transaction(async (tx) => {
      const record = await tx.serviceRequest.update({
        where: { id },
        data: {
          status: dto.status ?? existing.status,
          severity: dto.severity ?? existing.severity,
          departmentId: dto.departmentId ?? existing.departmentId,
          resolvedAt,
        },
      });

      await tx.caseEvent.create({
        data: {
          requestId: id,
          actorId: actor.id,
          actorRole: actor.role,
          eventType: dto.departmentId && dto.departmentId !== existing.departmentId
            ? 'ROUTED'
            : 'STATUS_CHANGED',
          summary:
            dto.note?.trim() ||
            `Case updated to ${record.status} (${record.severity})`,
          isPublic: dto.isPublicNote ?? true,
        },
      });

      return record;
    });

    await this.redis.del('civicos:analytics:summary');
    return this.repo.findById(updated.id);
  }
}
