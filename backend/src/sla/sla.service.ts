import { Injectable, Logger } from '@nestjs/common';
import { RequestStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

const ACTIVE_SLA_STATUSES: RequestStatus[] = [
  RequestStatus.SUBMITTED,
  RequestStatus.TRIAGED,
  RequestStatus.ASSIGNED,
  RequestStatus.IN_PROGRESS,
];

@Injectable()
export class SlaService {
  private readonly logger = new Logger(SlaService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async evaluateBreaches(now = new Date()) {
    const overdue = await this.prisma.serviceRequest.findMany({
      where: {
        status: { in: ACTIVE_SLA_STATUSES },
        slaDueAt: { lt: now },
      },
      include: {
        department: { select: { name: true, escalationEmail: true } },
      },
    });

    if (overdue.length === 0) {
      return { escalatedCount: 0, escalatedCodes: [] as string[] };
    }

    const escalatedCodes: string[] = [];
    for (const req of overdue) {
      const nextLevel = req.escalationLevel + 1;
      await this.prisma.$transaction(async (tx) => {
        await tx.serviceRequest.update({
          where: { id: req.id },
          data: {
            status: RequestStatus.ESCALATED,
            escalationLevel: nextLevel,
            escalatedAt: now,
          },
        });
        await tx.caseEvent.create({
          data: {
            requestId: req.id,
            actorRole: 'SYSTEM_SLA',
            eventType: 'SLA_ESCALATED',
            summary: `SLA timer breached; escalated to level ${nextLevel} (${req.department?.name ?? 'Central Dispatch'})`,
            isPublic: true,
            metadata: {
              escalationLevel: nextLevel,
              escalationEmail: req.department?.escalationEmail ?? null,
            },
          },
        });
      });
      escalatedCodes.push(req.trackingCode);
    }

    await this.redis.del('civicos:analytics:summary');
    this.logger.warn(`Escalated ${escalatedCodes.length} overdue requests: ${escalatedCodes.join(', ')}`);
    return { escalatedCount: escalatedCodes.length, escalatedCodes };
  }

  async listAtRisk(hoursThreshold = 6) {
    const cutoff = new Date(Date.now() + hoursThreshold * 60 * 60 * 1000);
    return this.prisma.serviceRequest.findMany({
      where: {
        status: { in: [...ACTIVE_SLA_STATUSES, RequestStatus.ESCALATED] },
        slaDueAt: { lte: cutoff },
      },
      include: {
        department: { select: { code: true, name: true } },
      },
      orderBy: { slaDueAt: 'asc' },
    });
  }
}
