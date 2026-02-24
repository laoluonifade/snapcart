import { Injectable } from '@nestjs/common';
import { BrandStatus, Role, User } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

interface CreateUserInput {
  email: string;
  fullName: string;
  passwordHash: string;
  role: Role;
  brandName?: string;
  brandSlug?: string;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  updatePasswordByEmail(email: string, passwordHash: string): Promise<User> {
    return this.prisma.user.update({
      where: { email },
      data: { passwordHash },
    });
  }

  async createWithOptionalBrand(input: CreateUserInput): Promise<User> {
    if (input.brandName && input.brandSlug) {
      return this.prisma.$transaction(async (tx) => {
        const brand = await tx.brand.create({
          data: {
            name: input.brandName!,
            slug: input.brandSlug!,
            status: BrandStatus.PENDING,
          },
        });

        return tx.user.create({
          data: {
            email: input.email,
            fullName: input.fullName,
            passwordHash: input.passwordHash,
            role: input.role,
            brandId: brand.id,
          },
        });
      });
    }

    return this.prisma.user.create({
      data: {
        email: input.email,
        fullName: input.fullName,
        passwordHash: input.passwordHash,
        role: input.role,
      },
    });
  }
}
