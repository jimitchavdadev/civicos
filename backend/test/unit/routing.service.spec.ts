import { RequestSeverity } from '@prisma/client';
import { RoutingService } from '../../src/requests/routing.service';
import { PrismaService } from '../../src/prisma/prisma.service';

describe('RoutingService', () => {
  const mockPrisma = {
    department: { findUnique: jest.fn() },
    $queryRaw: jest.fn(),
  } as unknown as PrismaService;

  const service = new RoutingService(mockPrisma);

  it('computes tighter SLA due date for CRITICAL severity', () => {
    const base = new Date('2026-12-20T10:00:00.000Z');
    const due = service.computeSlaDueAt(48, RequestSeverity.CRITICAL, base);
    expect(due.toISOString()).toBe('2026-12-20T22:00:00.000Z');
  });

  it('enforces a minimum 2-hour SLA floor', () => {
    const base = new Date('2026-12-20T10:00:00.000Z');
    const due = service.computeSlaDueAt(4, RequestSeverity.CRITICAL, base);
    expect(due.toISOString()).toBe('2026-12-20T12:00:00.000Z');
  });

  it('formats tracking codes with year and zero-padded sequence', () => {
    const date = new Date('2026-06-01T00:00:00.000Z');
    expect(service.generateTrackingCode(7, date)).toBe('CIV-2026-0007');
    expect(service.generateTrackingCode(1042, date)).toBe('CIV-2026-1042');
  });

  it('returns null when coordinates fall outside municipal wards', async () => {
    (mockPrisma.$queryRaw as jest.Mock).mockResolvedValue([]);
    const wardId = await service.resolveWardByCoordinates(0, 0);
    expect(wardId).toBeNull();
  });
});
