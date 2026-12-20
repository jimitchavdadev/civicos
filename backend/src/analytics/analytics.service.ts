import { Injectable } from '@nestjs/common';
import { RequestStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class AnalyticsService {
  private static readonly CACHE_KEY = 'civicos:analytics:summary';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async getSummary() {
    const cached = await this.redis.getJson<Record<string, unknown>>(AnalyticsService.CACHE_KEY);
    if (cached) {
      return cached;
    }

    const [requests, departments] = await Promise.all([
      this.prisma.serviceRequest.findMany({
        select: {
          status: true,
          category: true,
          severity: true,
          departmentId: true,
          slaDueAt: true,
          resolvedAt: true,
          escalationLevel: true,
          createdAt: true,
        },
      }),
      this.prisma.department.findMany({
        select: { id: true, code: true, name: true, slaDefaultHours: true },
      }),
    ]);

    const now = new Date();
    const total = requests.length;
    const resolved = requests.filter(
      (r) => r.status === RequestStatus.RESOLVED || r.status === RequestStatus.CLOSED,
    );
    const escalated = requests.filter((r) => r.escalationLevel > 0).length;
    const withinSla = resolved.filter(
      (r) => r.resolvedAt && r.resolvedAt <= r.slaDueAt,
    ).length;
    const openOverdue = requests.filter(
      (r) =>
        r.status !== RequestStatus.RESOLVED &&
        r.status !== RequestStatus.CLOSED &&
        r.status !== RequestStatus.REJECTED &&
        r.slaDueAt < now,
    ).length;

    const avgResolutionHours =
      resolved.length > 0
        ? Number(
            (
              resolved.reduce((acc, r) => {
                const ms = (r.resolvedAt?.getTime() ?? r.createdAt.getTime()) - r.createdAt.getTime();
                return acc + Math.max(0, ms / 3600000);
              }, 0) / resolved.length
            ).toFixed(1),
          )
        : 0;

    const byDepartment = departments.map((dept) => {
      const deptReqs = requests.filter((r) => r.departmentId === dept.id);
      const deptResolved = deptReqs.filter((r) => r.resolvedAt !== null);
      const deptSlaMet = deptResolved.filter(
        (r) => r.resolvedAt && r.resolvedAt <= r.slaDueAt,
      ).length;
      return {
        departmentCode: dept.code,
        departmentName: dept.name,
        totalCases: deptReqs.length,
        openCases: deptReqs.length - deptResolved.length,
        resolvedCases: deptResolved.length,
        slaComplianceRate:
          deptResolved.length > 0 ? Math.round((deptSlaMet / deptResolved.length) * 100) : 100,
      };
    });

    const summary = {
      totalCases: total,
      openCases: total - resolved.length,
      resolvedCases: resolved.length,
      escalatedCases: escalated,
      openOverdueCases: openOverdue,
      slaComplianceRate:
        resolved.length > 0 ? Math.round((withinSla / resolved.length) * 100) : 100,
      avgResolutionHours,
      byDepartment,
      generatedAt: now.toISOString(),
    };

    await this.redis.setJson(AnalyticsService.CACHE_KEY, summary, 30);
    return summary;
  }
}
