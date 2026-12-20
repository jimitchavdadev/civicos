import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class DepartmentsService {
  private static readonly CACHE_KEY = 'civicos:departments:all';

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll() {
    const cached = await this.redis.getJson<unknown[]>(DepartmentsService.CACHE_KEY);
    if (cached) {
      return cached;
    }
    const departments = await this.prisma.department.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { requests: true },
        },
      },
    });
    await this.redis.setJson(DepartmentsService.CACHE_KEY, departments, 120);
    return departments;
  }

  async findWards() {
    return this.prisma.ward.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        district: true,
      },
      orderBy: { code: 'asc' },
    });
  }
}
