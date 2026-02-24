import { BadRequestException, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class InventoryService {
  private readonly redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');

  constructor(private readonly prisma: PrismaService) {}

  private lockKey(variantId: string): string {
    return `inv_lock:${variantId}`;
  }

  async lockStock(variantId: string, quantity: number, ttlSeconds = 600): Promise<void> {
    const variant = await this.prisma.productVariant.findUnique({ where: { id: variantId } });
    if (!variant) throw new BadRequestException('Variant not found');

    const locked = Number((await this.redis.get(this.lockKey(variantId))) ?? '0');
    if (variant.stock - locked < quantity) {
      throw new BadRequestException('Insufficient stock');
    }

    await this.redis.incrby(this.lockKey(variantId), quantity);
    await this.redis.expire(this.lockKey(variantId), ttlSeconds);
  }

  async releaseStock(variantId: string, quantity: number): Promise<void> {
    const key = this.lockKey(variantId);
    const locked = Number((await this.redis.get(key)) ?? '0');
    const nextValue = Math.max(0, locked - quantity);
    await this.redis.set(key, String(nextValue), 'EX', 600);
  }

  async confirmStockDeduction(variantId: string, quantity: number): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.findUnique({ where: { id: variantId } });
      if (!variant || variant.stock < quantity) {
        throw new BadRequestException('Stock confirmation failed');
      }

      const stock = variant.stock - quantity;
      await tx.productVariant.update({
        where: { id: variantId },
        data: { stock, lowStockFlag: stock <= 5 },
      });
    });

    await this.releaseStock(variantId, quantity);
  }
}
