import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { AssignContractorDto } from './dto/assign-contractor.dto';
import { UpdateWorkOrderDto } from './dto/update-work-order.dto';
import { WorkOrdersService } from './work-orders.service';

@ApiTags('work-orders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('work-orders')
export class WorkOrdersController {
  constructor(private readonly workOrdersService: WorkOrdersService) {}

  @Roles(UserRole.TRIAGE_OFFICER, UserRole.DEPT_SUPERVISOR, UserRole.ADMIN)
  @Post()
  assign(@Body() dto: AssignContractorDto, @CurrentUser() user: AuthUser) {
    return this.workOrdersService.assign(dto, user);
  }

  @Roles(
    UserRole.TRIAGE_OFFICER,
    UserRole.DEPT_SUPERVISOR,
    UserRole.CONTRACTOR,
    UserRole.ADMIN,
  )
  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.workOrdersService.listForUser(user);
  }

  @Roles(
    UserRole.CONTRACTOR,
    UserRole.DEPT_SUPERVISOR,
    UserRole.ADMIN,
  )
  @Patch(':id')
  updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateWorkOrderDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.workOrdersService.updateStatus(id, dto, user);
  }
}
