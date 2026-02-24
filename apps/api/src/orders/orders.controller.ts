import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PaymentProvider } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/roles.decorator';
import { Role } from '../common/roles.enum';
import { RolesGuard } from '../common/roles.guard';
import { CheckoutDto, UpdateOrderStatusDto } from './dto';
import { OrdersService } from './orders.service';

@ApiTags('Orders')
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('checkout')
  checkout(@Req() req: { user: { userId: string } }, @Body() dto: CheckoutDto) {
    return this.ordersService.checkout(req.user.userId, dto.cartId, {
      addressLine1: dto.addressLine1,
      addressLine2: dto.addressLine2 ?? '',
      city: dto.city,
      state: dto.state,
      country: dto.country,
      postalCode: dto.postalCode,
    });
  }

  @Get(':orderId/tracking')
  tracking(@Param('orderId') orderId: string) {
    return this.ordersService.getTracking(orderId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('my')
  myOrders(@Req() req: { user: { userId: string } }) {
    return this.ordersService.listForUser(req.user.userId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BRAND_ADMIN, Role.BRAND_STAFF)
  @Get('brand')
  brandOrders(@Req() req: { user: { brandId: string } }) {
    return this.ordersService.listForBrand(req.user.brandId);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post('payment-intent')
  paymentIntent(@Body() body: { orderId: string; provider: PaymentProvider }) {
    return this.ordersService.createPaymentIntent(body.orderId, body.provider);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BRAND_ADMIN, Role.BRAND_STAFF)
  @Patch('status')
  setStatus(@Body() dto: UpdateOrderStatusDto & { orderId: string }) {
    return this.ordersService.updateStatus(dto.orderId, dto.status as never);
  }
}
