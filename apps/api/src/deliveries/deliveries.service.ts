import { Injectable, NotFoundException } from '@nestjs/common';
import { DeliveryStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DeliveriesService {
  constructor(private readonly prisma: PrismaService) {}

  async getQuote(orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('Order not found');

    const quoteAmount = await this.fetchQuoteFromProvider(
      order.id,
      order.subtotal,
      order.addressJson as Record<string, string>,
    );

    return this.prisma.delivery.upsert({
      where: { orderId },
      update: { quoteAmount, status: DeliveryStatus.PENDING },
      create: {
        orderId,
        quoteAmount,
        status: DeliveryStatus.PENDING,
        payload: { source: 'chowdeck-adapter' },
      },
    });
  }

  async book(orderId: string) {
    const delivery = await this.prisma.delivery.findUnique({ where: { orderId } });
    if (!delivery) throw new NotFoundException('Delivery quote not found');

    const providerRef = await this.bookWithProvider(orderId);
    return this.prisma.delivery.update({
      where: { orderId },
      data: {
        status: DeliveryStatus.BOOKED,
        providerRef,
        trackingUrl: `https://tracking.readytowear.com/${providerRef}`,
      },
    });
  }

  async track(orderId: string) {
    const delivery = await this.prisma.delivery.findUnique({ where: { orderId } });
    if (!delivery) throw new NotFoundException('Delivery not found');

    const providerStatus = await this.trackWithProvider(delivery.providerRef ?? orderId);
    if (providerStatus) {
      await this.updateStatus(orderId, providerStatus);
    }

    return this.prisma.delivery.findUnique({ where: { orderId } });
  }

  async updateStatus(orderId: string, status: DeliveryStatus) {
    const delivery = await this.prisma.delivery.update({ where: { orderId }, data: { status } });

    if (status === DeliveryStatus.BOOKED || status === DeliveryStatus.PICKED_UP) {
      await this.prisma.order.update({ where: { id: orderId }, data: { status: 'OUT_FOR_DELIVERY' } });
    }

    if (status === DeliveryStatus.DELIVERED) {
      await this.prisma.order.update({ where: { id: orderId }, data: { status: 'DELIVERED' } });
    }

    return delivery;
  }

  private getBaseUrl(): string | undefined {
    return process.env.CHOWDECK_API_BASE_URL ?? process.env.LOGISTICS_API_BASE_URL;
  }

  private getApiKey(): string | undefined {
    return process.env.CHOWDECK_API_KEY ?? process.env.LOGISTICS_API_KEY;
  }

  private async fetchQuoteFromProvider(
    orderId: string,
    subtotal: number,
    address: Record<string, string>,
  ): Promise<number> {
    const baseUrl = this.getBaseUrl();
    const apiKey = this.getApiKey();

    if (!baseUrl || !apiKey || baseUrl.includes('example')) {
      return Math.max(2500, Math.round(subtotal * 0.03));
    }

    try {
      const response = await fetch(`${baseUrl}/v1/quotes`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orderId, subtotal, address }),
      });

      if (!response.ok) return Math.max(2500, Math.round(subtotal * 0.03));
      const json = (await response.json()) as { amount?: number };
      return json.amount ?? Math.max(2500, Math.round(subtotal * 0.03));
    } catch {
      return Math.max(2500, Math.round(subtotal * 0.03));
    }
  }

  private async bookWithProvider(orderId: string): Promise<string> {
    const baseUrl = this.getBaseUrl();
    const apiKey = this.getApiKey();

    if (!baseUrl || !apiKey || baseUrl.includes('example')) {
      return `dlv_${Date.now()}`;
    }

    try {
      const response = await fetch(`${baseUrl}/v1/orders`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ orderId }),
      });

      if (!response.ok) return `dlv_${Date.now()}`;
      const json = (await response.json()) as { trackingId?: string };
      return json.trackingId ?? `dlv_${Date.now()}`;
    } catch {
      return `dlv_${Date.now()}`;
    }
  }

  private async trackWithProvider(providerRef: string): Promise<DeliveryStatus | null> {
    const baseUrl = this.getBaseUrl();
    const apiKey = this.getApiKey();

    if (!baseUrl || !apiKey || baseUrl.includes('example')) return null;

    try {
      const response = await fetch(`${baseUrl}/v1/orders/${providerRef}`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${apiKey}` },
      });

      if (!response.ok) return null;
      const json = (await response.json()) as { status?: string };

      switch (json.status?.toLowerCase()) {
        case 'booked':
          return DeliveryStatus.BOOKED;
        case 'picked_up':
          return DeliveryStatus.PICKED_UP;
        case 'delivered':
          return DeliveryStatus.DELIVERED;
        case 'failed':
          return DeliveryStatus.FAILED;
        default:
          return null;
      }
    } catch {
      return null;
    }
  }
}
