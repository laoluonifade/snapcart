import { Body, Controller, Get, Param, Post, Patch } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { DeliveryStatus } from '@prisma/client';
import { DeliveriesService } from './deliveries.service';

@ApiTags('Deliveries')
@Controller('deliveries')
export class DeliveriesController {
  constructor(private readonly deliveriesService: DeliveriesService) {}

  @Post(':orderId/quote')
  quote(@Param('orderId') orderId: string) {
    return this.deliveriesService.getQuote(orderId);
  }

  @Post(':orderId/book')
  book(@Param('orderId') orderId: string) {
    return this.deliveriesService.book(orderId);
  }

  @Get(':orderId/track')
  track(@Param('orderId') orderId: string) {
    return this.deliveriesService.track(orderId);
  }

  @Patch(':orderId/status')
  status(@Param('orderId') orderId: string, @Body() body: { status: DeliveryStatus }) {
    return this.deliveriesService.updateStatus(orderId, body.status);
  }
}
