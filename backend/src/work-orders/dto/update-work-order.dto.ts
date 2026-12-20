import { IsEnum, IsOptional, IsString, IsUrl, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WorkOrderStatus } from '@prisma/client';

export class UpdateWorkOrderDto {
  @ApiProperty({ enum: WorkOrderStatus })
  @IsEnum(WorkOrderStatus)
  status!: WorkOrderStatus;

  @ApiPropertyOptional({ example: 'Replaced grate and flushed drain line.' })
  @IsOptional()
  @IsString()
  @MaxLength(1000)
  completionNotes?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=800' })
  @IsOptional()
  @IsUrl({ require_tld: false })
  evidenceUrl?: string;
}
