import { Injectable, NotFoundException } from '@nestjs/common';
import { BrandStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class BrandsService {
  constructor(private readonly prisma: PrismaService) {}

  listFeatured() {
    return this.prisma.brand.findMany({
      where: { status: BrandStatus.APPROVED, deletedAt: null },
      take: 12,
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBySlug(slug: string) {
    const brand = await this.prisma.brand.findUnique({ where: { slug } });
    if (!brand || brand.deletedAt) {
      throw new NotFoundException('Brand not found');
    }

    return brand;
  }

  pendingApproval() {
    return this.prisma.brand.findMany({
      where: { status: BrandStatus.PENDING, deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
  }

  updateStatus(id: string, status: BrandStatus) {
    return this.prisma.brand.update({ where: { id }, data: { status } });
  }
}
