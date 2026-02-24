import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import Redis from 'ioredis';
import { Role } from '@prisma/client';
import { UsersService } from '../users/users.service';
import { RegisterDto } from './dto';

@Injectable()
export class AuthService {
  private readonly redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');

  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<{ accessToken: string }> {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) throw new BadRequestException('Email already exists');

    const passwordHash = await bcrypt.hash(dto.password, 10);
    const role = dto.brandName && dto.brandSlug ? Role.BRAND_ADMIN : Role.CUSTOMER;

    const user = await this.usersService.createWithOptionalBrand({
      ...dto,
      passwordHash,
      role,
    });

    return { accessToken: await this.signToken(user.id, user.email, user.role, user.brandId ?? undefined) };
  }

  async login(email: string, password: string, allowedRoles?: Role[]): Promise<{ accessToken: string }> {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      throw new UnauthorizedException('Invalid role for this login');
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) throw new UnauthorizedException('Invalid credentials');

    return { accessToken: await this.signToken(user.id, user.email, user.role, user.brandId ?? undefined) };
  }

  async requestPasswordReset(email: string): Promise<{ message: string; resetToken?: string }> {
    const user = await this.usersService.findByEmail(email);
    if (!user) return { message: 'If the account exists, reset instructions have been sent.' };

    const token = randomBytes(32).toString('hex');
    await this.redis.set(`pwd_reset:${token}`, user.email, 'EX', 60 * 15);

    return {
      message: 'Reset token generated. Send via email provider in production.',
      resetToken: token,
    };
  }

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const email = await this.redis.get(`pwd_reset:${token}`);
    if (!email) throw new BadRequestException('Invalid or expired reset token');

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await this.usersService.updatePasswordByEmail(email, passwordHash);
    await this.redis.del(`pwd_reset:${token}`);

    return { message: 'Password reset successful' };
  }

  logout(): { message: string } {
    return { message: 'Logged out successfully' };
  }

  private async signToken(
    userId: string,
    email: string,
    role: Role,
    brandId?: string,
  ): Promise<string> {
    return this.jwtService.signAsync({ sub: userId, email, role, brandId });
  }
}
