import { IsEnum, IsOptional, IsString } from 'class-validator';
import { RequestCategory, RequestSeverity, RequestStatus } from '@prisma/client';

export class QueryRequestsDto {
  @IsOptional()
  @IsEnum(RequestStatus)
  status?: RequestStatus;

  @IsOptional()
  @IsEnum(RequestCategory)
  category?: RequestCategory;

  @IsOptional()
  @IsEnum(RequestSeverity)
  severity?: RequestSeverity;

  @IsOptional()
  @IsString()
  departmentId?: string;

  @IsOptional()
  @IsString()
  wardId?: string;

  @IsOptional()
  @IsString()
  search?: string;
}
