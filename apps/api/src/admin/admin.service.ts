import { Injectable } from '@nestjs/common';
import { BrandStatus, OrderStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  approveBrand(brandId: string) {
    return this.prisma.brand.update({ where: { id: brandId }, data: { status: BrandStatus.APPROVED } });
  }

  suspendBrand(brandId: string) {
    return this.prisma.brand.update({ where: { id: brandId }, data: { status: BrandStatus.SUSPENDED } });
  }

  platformRevenue() {
    return this.prisma.order.aggregate({
      _sum: { total: true },
      where: {
        status: {
          in: [
            OrderStatus.PAID,
            OrderStatus.PREPARING,
            OrderStatus.OUT_FOR_DELIVERY,
            OrderStatus.DELIVERED,
          ],
        },
      },
    });
  }

  allOrders() {
    return this.prisma.order.findMany({
      include: { items: true, payment: true, delivery: true, brand: true, user: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  manageCategory(name: string, slug: string) {
    return this.prisma.category.upsert({
      where: { slug },
      update: { name },
      create: { name, slug },
    });
  }

  markFeatured(productId: string, featured: boolean) {
    return this.prisma.product.update({ where: { id: productId }, data: { featured } });
  }
}
