import { Injectable } from '@nestjs/common';
import { RequestCategory, RequestSeverity } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const SEVERITY_SLA_MULTIPLIER: Record<RequestSeverity, number> = {
  CRITICAL: 0.25,
  HIGH: 0.5,
  MEDIUM: 1.0,
  LOW: 1.5,
};

@Injectable()
export class RoutingService {
  constructor(private readonly prisma: PrismaService) {}

  computeSlaDueAt(defaultHours: number, severity: RequestSeverity, from = new Date()): Date {
    const multiplier = SEVERITY_SLA_MULTIPLIER[severity] ?? 1.0;
    const effectiveHours = Math.max(2, Math.round(defaultHours * multiplier));
    return new Date(from.getTime() + effectiveHours * 60 * 60 * 1000);
  }

  async resolveDepartmentForCategory(category: RequestCategory) {
    return this.prisma.department.findUnique({
      where: { code: category },
    });
  }

  async resolveWardByCoordinates(latitude: number, longitude: number): Promise<string | null> {
    const rows = await this.prisma.$queryRaw<Array<{ id: string }>>`
      SELECT id
      FROM "Ward"
      WHERE boundary IS NOT NULL
        AND ST_Contains(boundary, ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326))
      LIMIT 1
    `;
    return rows[0]?.id ?? null;
  }

  generateTrackingCode(sequenceNumber: number, date = new Date()): string {
    const year = date.getUTCFullYear();
    const padded = String(sequenceNumber).padStart(4, '0');
    return `CIV-${year}-${padded}`;
  }
}
