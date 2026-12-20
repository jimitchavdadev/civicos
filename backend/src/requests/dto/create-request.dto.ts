import {
  IsEmail,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { RequestCategory, RequestSeverity } from '@prisma/client';

export class CreateRequestDto {
  @ApiProperty({ example: 'Collapsed stormwater grate on Oak & 4th' })
  @IsString()
  @MinLength(5)
  @MaxLength(160)
  title!: string;

  @ApiProperty({ example: 'Grate is sunken 12cm and pooling water across bicycle lane.' })
  @IsString()
  @MinLength(10)
  @MaxLength(2000)
  description!: string;

  @ApiProperty({ enum: RequestCategory, example: RequestCategory.ROADS })
  @IsEnum(RequestCategory)
  category!: RequestCategory;

  @ApiPropertyOptional({ enum: RequestSeverity, default: RequestSeverity.MEDIUM })
  @IsOptional()
  @IsEnum(RequestSeverity)
  severity?: RequestSeverity;

  @ApiProperty({ example: 37.7749 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({ example: -122.4194 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiProperty({ example: '412 Oak St, Civic Center' })
  @IsString()
  @MinLength(4)
  @MaxLength(240)
  address!: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800' })
  @IsOptional()
  @IsUrl({ require_tld: false })
  photoUrl?: string;

  @ApiProperty({ example: 'Jordan Rivera' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  reporterName!: string;

  @ApiProperty({ example: 'jordan@example.org' })
  @IsEmail()
  reporterEmail!: string;
}
