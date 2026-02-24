import { BadRequestException, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { PrismaService } from '../prisma/prisma.service';
import { InventoryService } from '../inventory/inventory.service';

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface CartPayload {
  items: CartItem[];
}

@Injectable()
export class CartsService {
  private readonly redis = new Redis(process.env.REDIS_URL ?? 'redis://localhost:6379');

  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
  ) {}

  private key(cartId: string): string {
    return `cart:${cartId}`;
  }

  async get(cartId: string): Promise<CartPayload> {
    const value = await this.redis.get(this.key(cartId));
    return value ? (JSON.parse(value) as CartPayload) : { items: [] };
  }

  async getWithSummary(cartId: string): Promise<CartPayload & { subtotal: number }> {
    const cart = await this.get(cartId);
    if (cart.items.length === 0) return { ...cart, subtotal: 0 };

    const variants = await this.prisma.productVariant.findMany({
      where: { id: { in: cart.items.map((i) => i.variantId) } },
      include: { product: true },
    });

    const subtotal = cart.items.reduce((sum, item) => {
      const variant = variants.find((v) => v.id === item.variantId);
      if (!variant) return sum;
      const unitPrice = variant.product.discountPrice ?? variant.product.price;
      return sum + unitPrice * item.quantity;
    }, 0);

    return { ...cart, subtotal };
  }

  async add(cartId: string, item: CartItem): Promise<CartPayload> {
    const variant = await this.prisma.productVariant.findUnique({ where: { id: item.variantId } });
    if (!variant) throw new BadRequestException('Variant not found');

    await this.inventoryService.lockStock(item.variantId, item.quantity, 600);

    const current = await this.get(cartId);
    const existing = current.items.find((i) => i.variantId === item.variantId);

    if (existing) {
      existing.quantity += item.quantity;
    } else {
      current.items.push(item);
    }

    await this.redis.set(this.key(cartId), JSON.stringify(current), 'EX', 60 * 30);
    return current;
  }

  async updateQuantity(cartId: string, variantId: string, quantity: number): Promise<CartPayload> {
    const current = await this.get(cartId);
    const item = current.items.find((i) => i.variantId === variantId);
    if (!item) throw new BadRequestException('Item not found in cart');

    if (quantity > item.quantity) {
      await this.inventoryService.lockStock(variantId, quantity - item.quantity, 600);
    }

    if (quantity < item.quantity) {
      await this.inventoryService.releaseStock(variantId, item.quantity - quantity);
    }

    item.quantity = quantity;
    await this.redis.set(this.key(cartId), JSON.stringify(current), 'EX', 60 * 30);
    return current;
  }

  async replaceVariant(cartId: string, oldVariantId: string, newVariantId: string): Promise<CartPayload> {
    const current = await this.get(cartId);
    const item = current.items.find((i) => i.variantId === oldVariantId);
    if (!item) throw new BadRequestException('Item not found in cart');

    const newVariant = await this.prisma.productVariant.findUnique({ where: { id: newVariantId } });
    if (!newVariant) throw new BadRequestException('New variant not found');

    await this.inventoryService.releaseStock(oldVariantId, item.quantity);
    await this.inventoryService.lockStock(newVariantId, item.quantity, 600);

    item.variantId = newVariantId;
    await this.redis.set(this.key(cartId), JSON.stringify(current), 'EX', 60 * 30);
    return current;
  }

  async removeItem(cartId: string, variantId: string): Promise<CartPayload> {
    const current = await this.get(cartId);
    const item = current.items.find((i) => i.variantId === variantId);
    if (!item) return current;

    await this.inventoryService.releaseStock(variantId, item.quantity);

    const filtered = { items: current.items.filter((i) => i.variantId !== variantId) };
    await this.redis.set(this.key(cartId), JSON.stringify(filtered), 'EX', 60 * 30);
    return filtered;
  }

  async clear(cartId: string): Promise<void> {
    const current = await this.get(cartId);
    await Promise.all(current.items.map((i) => this.inventoryService.releaseStock(i.variantId, i.quantity)));
    await this.redis.del(this.key(cartId));
  }
}
