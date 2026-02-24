import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { OrderStatus, PaymentProvider, PaymentStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CartsService } from '../carts/carts.service';
import { InventoryService } from '../inventory/inventory.service';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cartsService: CartsService,
    private readonly inventoryService: InventoryService,
  ) {}

  async checkout(userId: string, cartId: string, address: Record<string, string>) {
    const cart = await this.cartsService.get(cartId);
    if (cart.items.length === 0) throw new BadRequestException('Cart is empty');

    const variants = await this.prisma.productVariant.findMany({
      where: { id: { in: cart.items.map((i) => i.variantId) } },
      include: { product: true },
    });

    const brandIds = [...new Set(variants.map((v) => v.product.brandId))];
    if (brandIds.length !== 1) throw new BadRequestException('Checkout supports a single brand per order');

    const subtotal = cart.items.reduce((sum, item) => {
      const variant = variants.find((v) => v.id === item.variantId);
      if (!variant) throw new BadRequestException('Variant missing');
      const unit = variant.product.discountPrice ?? variant.product.price;
      return sum + unit * item.quantity;
    }, 0);

    const deliveryFee = Math.round(subtotal * 0.03);

    return this.prisma.order.create({
      data: {
        userId,
        brandId: brandIds[0],
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        status: OrderStatus.PENDING,
        addressJson: address,
        items: {
          create: cart.items.map((item) => {
            const variant = variants.find((v) => v.id === item.variantId)!;
            return {
              productId: variant.productId,
              productVariantId: item.variantId,
              quantity: item.quantity,
              unitPrice: variant.product.discountPrice ?? variant.product.price,
            };
          }),
        },
      },
      include: { items: true },
    });
  }

  async createPaymentIntent(orderId: string, provider: PaymentProvider) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');

    const existing = await this.prisma.payment.findUnique({ where: { orderId } });
    if (existing && existing.status === PaymentStatus.VERIFIED) return existing;
    if (existing && existing.status === PaymentStatus.PENDING && existing.provider === provider) return existing;

    if (existing) {
      return this.prisma.payment.update({
        where: { orderId },
        data: {
          provider,
          providerRef: `rtw_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
          amount: order.total,
          status: PaymentStatus.PENDING,
        },
      });
    }

    return this.prisma.payment.create({
      data: {
        orderId,
        provider,
        providerRef: `rtw_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        amount: order.total,
        status: PaymentStatus.PENDING,
      },
    });
  }

  async markPaymentVerified(paymentRef: string, payload: unknown) {
    const payment = await this.prisma.payment.findUnique({
      where: { providerRef: paymentRef },
      include: { order: { include: { items: true } } },
    });

    if (!payment) throw new NotFoundException('Payment not found');

    if (payment.status === PaymentStatus.VERIFIED) {
      return this.prisma.order.findUnique({ where: { id: payment.orderId }, include: { items: true } });
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.VERIFIED, payload: payload as never, amount: payment.order.total },
      });

      await tx.order.update({
        where: { id: payment.orderId },
        data: { status: OrderStatus.PAID },
      });
    });

    for (const item of payment.order.items) {
      await this.inventoryService.confirmStockDeduction(item.productVariantId, item.quantity);
    }

    await this.cartsService.clear(`user:${payment.order.userId}`).catch(() => undefined);

    return this.prisma.order.findUnique({ where: { id: payment.orderId }, include: { items: true } });
  }

  async markPaymentFailed(paymentRef: string, payload: unknown) {
    const payment = await this.prisma.payment.findUnique({ where: { providerRef: paymentRef } });
    if (!payment) return { ok: true };

    if (payment.status !== PaymentStatus.VERIFIED) {
      await this.prisma.payment.update({
        where: { id: payment.id },
        data: { status: PaymentStatus.FAILED, payload: payload as never },
      });
    }

    return { ok: true };
  }

  listForUser(userId: string) {
    return this.prisma.order.findMany({
      where: { userId, deletedAt: null },
      include: { items: { include: { product: true, productVariant: true } }, payment: true, delivery: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  listForBrand(brandId: string) {
    return this.prisma.order.findMany({
      where: { brandId, deletedAt: null },
      include: { items: true, payment: true, delivery: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTracking(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: { include: { product: true, productVariant: true } }, delivery: true },
    });

    if (!order) throw new NotFoundException('Order not found');

    const timeline = [
      { label: 'Order Placed', done: true, timestamp: order.createdAt.toISOString() },
      {
        label: 'Payment Confirmed',
        done: ['PAID', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status),
        timestamp: ['PAID', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status)
          ? order.updatedAt.toISOString()
          : undefined,
      },
      {
        label: 'Preparing',
        done: ['PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status),
        timestamp: ['PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status)
          ? order.updatedAt.toISOString()
          : undefined,
      },
      {
        label: 'Out for Delivery',
        done: ['OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status),
        timestamp: ['OUT_FOR_DELIVERY', 'DELIVERED'].includes(order.status)
          ? order.updatedAt.toISOString()
          : undefined,
      },
      {
        label: 'Delivered',
        done: order.status === 'DELIVERED',
        timestamp: order.status === 'DELIVERED' ? order.updatedAt.toISOString() : undefined,
      },
    ];

    return {
      orderId,
      status: order.status,
      eta: order.delivery?.trackingUrl ? 'Within 24 hours' : 'ETA pending',
      timeline,
      order,
    };
  }

  updateStatus(orderId: string, status: OrderStatus) {
    return this.prisma.order.update({ where: { id: orderId }, data: { status } });
  }
}
