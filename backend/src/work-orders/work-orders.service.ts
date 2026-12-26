import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RequestStatus, UserRole, WorkOrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';
import { AuthUser } from '../common/decorators/current-user.decorator';
import { AssignContractorDto } from './dto/assign-contractor.dto';
import { UpdateWorkOrderDto } from './dto/update-work-order.dto';

@Injectable()
export class WorkOrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async assign(dto: AssignContractorDto, actor: AuthUser) {
    const [request, contractor] = await Promise.all([
      this.prisma.serviceRequest.findUnique({ where: { id: dto.requestId } }),
      this.prisma.user.findUnique({ where: { id: dto.contractorId } }),
    ]);
    if (!request) {
      throw new NotFoundException(`Service request ${dto.requestId} not found`);
    }
    if (
      request.status === RequestStatus.CLOSED ||
      request.status === RequestStatus.REJECTED
    ) {
      throw new ConflictException(`Cannot assign work order to ${request.status} request`);
    }
    if (!contractor || contractor.role !== UserRole.CONTRACTOR) {
      throw new BadRequestException('Target user is not a registered contractor');
    }

    const workOrder = await this.prisma.$transaction(async (tx) => {
      await tx.serviceRequest.update({
        where: { id: dto.requestId },
        data: { status: RequestStatus.ASSIGNED },
      });

      const created = await tx.workOrder.create({
        data: {
          requestId: dto.requestId,
          contractorId: dto.contractorId,
          assignedById: actor.id,
          instructions: dto.instructions.trim(),
          scheduledDate: dto.scheduledDate ? new Date(dto.scheduledDate) : null,
        },
        include: {
          contractor: { select: { id: true, fullName: true, email: true } },
          request: { select: { id: true, trackingCode: true, title: true, status: true } },
        },
      });

      await tx.caseEvent.create({
        data: {
          requestId: dto.requestId,
          actorId: actor.id,
          actorRole: actor.role,
          eventType: 'CONTRACTOR_ASSIGNED',
          summary: `Work order assigned to contractor ${contractor.fullName}`,
          isPublic: true,
        },
      });

      return created;
    });

    await this.redis.del('civicos:analytics:summary');
    return workOrder;
  }

  async listForUser(user: AuthUser) {
    const where = user.role === UserRole.CONTRACTOR ? { contractorId: user.id } : {};
    return this.prisma.workOrder.findMany({
      where,
      include: {
        contractor: { select: { id: true, fullName: true, email: true } },
        assignedBy: { select: { id: true, fullName: true } },
        request: {
          select: {
            id: true,
            trackingCode: true,
            title: true,
            category: true,
            severity: true,
            status: true,
            address: true,
            slaDueAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, dto: UpdateWorkOrderDto, actor: AuthUser) {
    const existing = await this.prisma.workOrder.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Work order ${id} not found`);
    }
    if (actor.role === UserRole.CONTRACTOR && existing.contractorId !== actor.id) {
      throw new ForbiddenException('Contractors may only update their own work orders');
    }
    if (
      existing.status === WorkOrderStatus.COMPLETED ||
      existing.status === WorkOrderStatus.CANCELLED
    ) {
      throw new ConflictException(`Work order is already in terminal status ${existing.status}`);
    }

    const nextReqStatus = this.mapRequestStatus(dto.status);
    const now = new Date();

    const updated = await this.prisma.$transaction(async (tx) => {
      if (nextReqStatus) {
        await tx.serviceRequest.update({
          where: { id: existing.requestId },
          data: {
            status: nextReqStatus,
            resolvedAt: nextReqStatus === RequestStatus.RESOLVED ? now : undefined,
          },
        });
      }

      const wo = await tx.workOrder.update({
        where: { id },
        data: {
          status: dto.status,
          completionNotes: dto.completionNotes?.trim() ?? existing.completionNotes,
          evidenceUrl: dto.evidenceUrl ?? existing.evidenceUrl,
          completedAt: dto.status === WorkOrderStatus.COMPLETED ? now : existing.completedAt,
        },
        include: {
          contractor: { select: { id: true, fullName: true, email: true } },
          request: { select: { id: true, trackingCode: true, title: true, status: true } },
        },
      });

      await tx.caseEvent.create({
        data: {
          requestId: existing.requestId,
          actorId: actor.id,
          actorRole: actor.role,
          eventType: dto.status === WorkOrderStatus.COMPLETED ? 'RESOLVED' : 'WORK_ORDER_UPDATED',
          summary:
            dto.completionNotes?.trim() ||
            `Contractor updated work order status to ${dto.status}`,
          isPublic: true,
        },
      });

      return wo;
    });

    await this.redis.del('civicos:analytics:summary');
    return updated;
  }

  private mapRequestStatus(status: WorkOrderStatus): RequestStatus | null {
    if (status === WorkOrderStatus.ACCEPTED || status === WorkOrderStatus.ON_SITE) {
      return RequestStatus.IN_PROGRESS;
    }
    if (status === WorkOrderStatus.COMPLETED) {
      return RequestStatus.RESOLVED;
    }
    return null;
  }
}
