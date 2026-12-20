import { Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { SlaService } from './sla.service';

@ApiTags('sla')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('sla')
export class SlaController {
  constructor(private readonly slaService: SlaService) {}

  @Roles(UserRole.TRIAGE_OFFICER, UserRole.DEPT_SUPERVISOR, UserRole.ADMIN)
  @Get('at-risk')
  getAtRisk(@Query('hours') hours?: string) {
    const parsed = Number(hours ?? 6);
    return this.slaService.listAtRisk(Number.isFinite(parsed) && parsed > 0 ? parsed : 6);
  }

  @Roles(UserRole.DEPT_SUPERVISOR, UserRole.ADMIN)
  @Post('evaluate')
  evaluateNow() {
    return this.slaService.evaluateBreaches();
  }
}
