import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ example: 'citizen@example.org' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'StrongPass!2026' })
  @IsString()
  @MinLength(8)
  @MaxLength(72)
  password!: string;

  @ApiProperty({ example: 'Maya Patel' })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  fullName!: string;
}
