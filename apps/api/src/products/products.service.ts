import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { BrandStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto';

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(brandId: string, dto: CreateProductDto) {
    const brand = await this.prisma.brand.findUnique({ where: { id: brandId } });
    if (!brand || brand.status !== BrandStatus.APPROVED) {
      throw new BadRequestException('Brand is not approved');
    }

    return this.prisma.product.create({
      data: {
        brandId,
        categoryId: dto.categoryId,
        name: dto.name,
        description: dto.description,
        gender: dto.gender,
        price: dto.price,
        discountPrice: dto.discountPrice,
        fabric: dto.fabric,
        fitType: dto.fitType,
        tags: dto.tags,
        imageUrls: dto.imageUrls,
        variants: {
          create: dto.variants.map((v) => ({
            size: v.size,
            color: v.color,
            sku: v.sku,
            stock: v.stock,
            lowStockFlag: v.stock <= 5,
          })),
        },
      },
      include: { variants: true },
    });
  }

  listMarketplace(query: {
    category?: string;
    brand?: string;
    size?: string;
    color?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: 'newest' | 'price_low_high' | 'popularity';
    q?: string;
  }) {
    const where: Prisma.ProductWhereInput = {
      deletedAt: null,
      brand: { status: BrandStatus.APPROVED },
      category: query.category ? { slug: query.category } : undefined,
      brandId: query.brand,
      OR: query.q
        ? [
            { name: { contains: query.q, mode: 'insensitive' } },
            { description: { contains: query.q, mode: 'insensitive' } },
            { tags: { has: query.q.toLowerCase() } },
          ]
        : undefined,
      variants:
        query.size || query.color
          ? {
              some: {
                size: (query.size?.toUpperCase() as never) ?? undefined,
                color: query.color ? { equals: query.color, mode: 'insensitive' } : undefined,
              },
            }
          : undefined,
      price:
        query.minPrice || query.maxPrice
          ? { gte: query.minPrice ?? 0, lte: query.maxPrice ?? undefined }
          : undefined,
    };

    return this.prisma.product.findMany({
      where,
      include: { brand: true, variants: true, category: true },
      take: 40,
      orderBy:
        query.sort === 'price_low_high'
          ? { price: 'asc' }
          : query.sort === 'popularity'
            ? { popularity: 'desc' }
            : { createdAt: 'desc' },
    });
  }

  async getById(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { brand: true, variants: true, category: true },
    });

    if (!product || product.deletedAt) {
      throw new NotFoundException('Product not found');
    }

    const related = await this.prisma.product.findMany({
      where: {
        id: { not: id },
        brandId: product.brandId,
        deletedAt: null,
      },
      include: { brand: true, variants: true },
      take: 8,
      orderBy: { popularity: 'desc' },
    });

    return { product, related };
  }

  async listByBrandSlug(slug: string) {
    const brand = await this.prisma.brand.findUnique({ where: { slug } });
    if (!brand) throw new NotFoundException('Brand not found');

    return this.prisma.product.findMany({
      where: { brandId: brand.id, deletedAt: null },
      include: { variants: true, category: true, brand: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTrending() {
    return this.prisma.product.findMany({
      where: { deletedAt: null },
      orderBy: { popularity: 'desc' },
      take: 12,
      include: { brand: true, variants: true },
    });
  }

  async getNewArrivals() {
    return this.prisma.product.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 12,
      include: { brand: true, variants: true },
    });
  }

  async getFeatured() {
    return this.prisma.product.findMany({
      where: { featured: true, deletedAt: null },
      orderBy: { popularity: 'desc' },
      take: 12,
      include: { brand: true, variants: true },
    });
  }
}
