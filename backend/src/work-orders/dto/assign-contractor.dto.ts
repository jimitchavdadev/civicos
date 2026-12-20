import { IsDateString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AssignContractorDto {
  @ApiProperty({ description: 'Service request ID' })
  @IsString()
  requestId!: string;

  @ApiProperty({ description: 'Contractor user ID' })
  @IsString()
  contractorId!: string;

  @ApiProperty({ example: 'Clear blocked catch basin and replace broken cast-iron grate.' })
  @IsString()
  @MinLength(5)
  @MaxLength(1000)
  instructions!: string;

  @ApiPropertyOptional({ example: '2026-12-22T10:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  scheduledDate?: string;
}
