import { Body, Controller, Headers, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('paystack/initialize')
  initializePaystack(@Body() body: { orderId: string; email: string; callbackUrl?: string }) {
    return this.paymentsService.initializePaystack(body.orderId, body.email, body.callbackUrl);
  }

  @Post('webhook/paystack')
  async paystackWebhook(@Headers('x-paystack-signature') signature: string, @Body() body: any) {
    if (!this.paymentsService.verifyPaystackWebhook(signature, body)) {
      return { ok: false };
    }

    return this.paymentsService.handlePaystackWebhook(body);
  }
}
