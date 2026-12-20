import { SlaService } from '../../src/sla/sla.service';
import { PrismaService } from '../../src/prisma/prisma.service';
import { RedisService } from '../../src/redis/redis.service';

describe('SlaService', () => {
  it('returns zero escalations when no active requests are overdue', async () => {
    const prisma = {
      serviceRequest: { findMany: jest.fn().mockResolvedValue([]) },
    } as unknown as PrismaService;
    const redis = { del: jest.fn() } as unknown as RedisService;

    const service = new SlaService(prisma, redis);
    const result = await service.evaluateBreaches();
    expect(result).toEqual({ escalatedCount: 0, escalatedCodes: [] });
  });

  it('escalates overdue requests and invalidates analytics cache', async () => {
    const txUpdate = jest.fn().mockResolvedValue({});
    const txCreateEvent = jest.fn().mockResolvedValue({});
    const prisma = {
      serviceRequest: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'req-1',
            trackingCode: 'CIV-2026-0099',
            escalationLevel: 0,
            department: { name: 'Roads', escalationEmail: 'roads@civicos.gov' },
          },
        ]),
      },
      $transaction: jest.fn(async (cb: (tx: unknown) => Promise<void>) =>
        cb({
          serviceRequest: { update: txUpdate },
          caseEvent: { create: txCreateEvent },
        }),
      ),
    } as unknown as PrismaService;
    const redis = { del: jest.fn().mockResolvedValue(undefined) } as unknown as RedisService;

    const service = new SlaService(prisma, redis);
    const result = await service.evaluateBreaches(new Date('2026-12-20T12:00:00Z'));

    expect(result.escalatedCount).toBe(1);
    expect(result.escalatedCodes).toEqual(['CIV-2026-0099']);
    expect(txUpdate).toHaveBeenCalledTimes(1);
    expect(txCreateEvent).toHaveBeenCalledTimes(1);
    expect(redis.del).toHaveBeenCalledWith('civicos:analytics:summary');
  });
});
