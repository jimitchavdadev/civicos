import { IsEmail, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'triage@civicos.gov' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'CivicOS!2026' })
  @IsString()
  @MinLength(6)
  password!: string;
}
