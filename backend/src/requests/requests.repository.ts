import { Injectable } from '@nestjs/common';
import { Prisma, RequestStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { QueryRequestsDto } from './dto/query-requests.dto';

@Injectable()
export class RequestsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(query: QueryRequestsDto) {
    const where: Prisma.ServiceRequestWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.category) where.category = query.category;
    if (query.severity) where.severity = query.severity;
    if (query.departmentId) where.departmentId = query.departmentId;
    if (query.wardId) where.wardId = query.wardId;
    if (query.search) {
      where.OR = [
        { trackingCode: { contains: query.search, mode: 'insensitive' } },
        { title: { contains: query.search, mode: 'insensitive' } },
        { address: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.serviceRequest.findMany({
      where,
      include: {
        department: { select: { id: true, code: true, name: true } },
        ward: { select: { id: true, code: true, name: true, district: true } },
        workOrders: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: {
            contractor: { select: { id: true, fullName: true, email: true } },
          },
        },
      },
      orderBy: [{ escalationLevel: 'desc' }, { slaDueAt: 'asc' }],
    });
  }

  async findPublicBoard() {
    return this.prisma.serviceRequest.findMany({
      where: { status: { not: RequestStatus.REJECTED } },
      select: {
        id: true,
        trackingCode: true,
        title: true,
        category: true,
        severity: true,
        status: true,
        latitude: true,
        longitude: true,
        address: true,
        escalationLevel: true,
        slaDueAt: true,
        resolvedAt: true,
        createdAt: true,
        department: { select: { code: true, name: true } },
        ward: { select: { code: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async findByTrackingCode(trackingCode: string) {
    return this.prisma.serviceRequest.findUnique({
      where: { trackingCode: trackingCode.toUpperCase() },
      include: {
        department: { select: { id: true, code: true, name: true } },
        ward: { select: { id: true, code: true, name: true, district: true } },
        workOrders: {
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            status: true,
            scheduledDate: true,
            completedAt: true,
            completionNotes: true,
            evidenceUrl: true,
          },
        },
        events: {
          where: { isPublic: true },
          orderBy: { createdAt: 'asc' },
          select: {
            id: true,
            actorRole: true,
            eventType: true,
            summary: true,
            createdAt: true,
          },
        },
      },
    });
  }

  async findById(id: string) {
    return this.prisma.serviceRequest.findUnique({
      where: { id },
      include: {
        department: true,
        ward: { select: { id: true, code: true, name: true, district: true } },
        workOrders: {
          orderBy: { createdAt: 'desc' },
          include: {
            contractor: { select: { id: true, fullName: true, email: true } },
            assignedBy: { select: { id: true, fullName: true } },
          },
        },
        events: { orderBy: { createdAt: 'asc' } },
      },
    });
  }

  async setSpatialPoint(requestId: string, longitude: number, latitude: number) {
    await this.prisma.$executeRaw`
      UPDATE "ServiceRequest"
      SET location = ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)
      WHERE id = ${requestId}
    `;
  }
}
