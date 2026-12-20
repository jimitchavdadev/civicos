import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  @Get()
  async check() {
    let database = 'down';
    let postgisVersion: string | null = null;
    try {
      const rows = await this.prisma.$queryRaw<Array<{ version: string }>>`
        SELECT PostGIS_Version() AS version
      `;
      database = 'up';
      postgisVersion = rows[0]?.version ?? null;
    } catch {
      database = 'down';
    }

    const redisOk = await this.redis.ping();

    return {
      status: database === 'up' ? 'ok' : 'degraded',
      service: 'civicos-api',
      timestamp: new Date().toISOString(),
      dependencies: {
        database,
        postgisVersion,
        redis: redisOk ? 'up' : 'down',
      },
    };
  }
}
