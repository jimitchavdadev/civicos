import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser, AuthUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { CreateRequestDto } from './dto/create-request.dto';
import { QueryRequestsDto } from './dto/query-requests.dto';
import { UpdateRequestDto } from './dto/update-request.dto';
import { RequestsService } from './requests.service';

@ApiTags('requests')
@Controller('requests')
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Post('public')
  createPublic(@Body() dto: CreateRequestDto) {
    return this.requestsService.create(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post()
  createAuthenticated(@Body() dto: CreateRequestDto, @CurrentUser() user: AuthUser) {
    return this.requestsService.create(dto, user);
  }

  @Get('public-board')
  getPublicBoard() {
    return this.requestsService.findPublicBoard();
  }

  @Get('track/:trackingCode')
  trackByCode(@Param('trackingCode') trackingCode: string) {
    return this.requestsService.findByTrackingCode(trackingCode);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.TRIAGE_OFFICER,
    UserRole.DEPT_SUPERVISOR,
    UserRole.CONTRACTOR,
    UserRole.ADMIN,
  )
  @Get()
  findAll(@Query() query: QueryRequestsDto) {
    return this.requestsService.findAll(query);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(
    UserRole.TRIAGE_OFFICER,
    UserRole.DEPT_SUPERVISOR,
    UserRole.CONTRACTOR,
    UserRole.ADMIN,
  )
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.requestsService.findOne(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TRIAGE_OFFICER, UserRole.DEPT_SUPERVISOR, UserRole.ADMIN)
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateRequestDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.requestsService.update(id, dto, user);
  }
}
