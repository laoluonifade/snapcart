import { BadRequestException, Injectable } from '@nestjs/common';
import { createHmac } from 'crypto';
import { PaymentProvider } from '@prisma/client';
import { DeliveriesService } from '../deliveries/deliveries.service';
import { OrdersService } from '../orders/orders.service';

@Injectable()
export class PaymentsService {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly deliveriesService: DeliveriesService,
  ) {}

  async initializePaystack(orderId: string, email: string, callbackUrl?: string) {
    const payment = await this.ordersService.createPaymentIntent(orderId, PaymentProvider.PAYSTACK);

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret || secret === 'replace_me') {
      return {
        provider: 'PAYSTACK',
        paymentRef: payment.providerRef,
        amount: payment.amount,
        authorizationUrl: `https://checkout.paystack.com/mock/${payment.providerRef}`,
      };
    }

    const response = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: payment.amount * 100,
        reference: payment.providerRef,
        callback_url: callbackUrl,
        metadata: { orderId },
      }),
    });

    if (!response.ok) throw new BadRequestException('Unable to initialize Paystack payment');

    const json = (await response.json()) as {
      data?: { authorization_url?: string; access_code?: string; reference?: string };
    };

    return {
      provider: 'PAYSTACK',
      paymentRef: payment.providerRef,
      amount: payment.amount,
      authorizationUrl: json.data?.authorization_url,
      accessCode: json.data?.access_code,
      reference: json.data?.reference,
    };
  }

  verifyPaystackWebhook(signature: string | undefined, payload: unknown): boolean {
    if (!signature || !payload) return false;

    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret || secret === 'replace_me') return true;

    const digest = createHmac('sha512', secret).update(JSON.stringify(payload)).digest('hex');
    return digest === signature;
  }

  async handlePaystackWebhook(body: any) {
    const event = body?.event;
    const reference = body?.data?.reference as string | undefined;
    if (!reference) return { ok: true };

    if (event === 'charge.success') {
      const order = await this.ordersService.markPaymentVerified(reference, body);
      if (order?.id) {
        await this.deliveriesService.getQuote(order.id).catch(() => undefined);
        await this.deliveriesService.book(order.id).catch(() => undefined);
      }
      return { ok: true };
    }

    if (event === 'charge.failed') {
      await this.ordersService.markPaymentFailed(reference, body);
      return { ok: true };
    }

    return { ok: true };
  }
}
