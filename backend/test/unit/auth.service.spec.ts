import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { AuthService } from '../../src/auth/auth.service';
import { PrismaService } from '../../src/prisma/prisma.service';

describe('AuthService', () => {
  const jwtService = { sign: jest.fn().mockReturnValue('mock.jwt.token') } as unknown as JwtService;

  it('throws ConflictException when registering an existing email', async () => {
    const prisma = {
      user: { findUnique: jest.fn().mockResolvedValue({ id: 'u1' }) },
    } as unknown as PrismaService;
    const service = new AuthService(prisma, jwtService);

    await expect(
      service.register({
        email: 'dup@civicos.gov',
        password: 'Password123!',
        fullName: 'Duplicate User',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('throws UnauthorizedException for invalid password', async () => {
    const hash = await bcrypt.hash('CorrectPass123!', 6);
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'u2',
          email: 'staff@civicos.gov',
          passwordHash: hash,
          fullName: 'Staff',
          role: UserRole.TRIAGE_OFFICER,
          departmentId: null,
        }),
      },
    } as unknown as PrismaService;
    const service = new AuthService(prisma, jwtService);

    await expect(
      service.login({ email: 'staff@civicos.gov', password: 'WrongPassword!' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
