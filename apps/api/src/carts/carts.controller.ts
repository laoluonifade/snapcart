import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import {
  AddCartItemDto,
  RemoveCartItemDto,
  ReplaceCartItemVariantDto,
  UpdateCartItemQuantityDto,
} from './dto';
import { CartsService } from './carts.service';

@ApiTags('Carts')
@Controller('carts')
export class CartsController {
  constructor(private readonly cartsService: CartsService) {}

  @Get(':cartId')
  get(@Param('cartId') cartId: string) {
    return this.cartsService.getWithSummary(cartId);
  }

  @Post(':cartId/items')
  add(@Param('cartId') cartId: string, @Body() dto: AddCartItemDto) {
    return this.cartsService.add(cartId, dto);
  }

  @Patch(':cartId/items/quantity')
  updateQuantity(@Param('cartId') cartId: string, @Body() dto: UpdateCartItemQuantityDto) {
    return this.cartsService.updateQuantity(cartId, dto.variantId, dto.quantity);
  }

  @Patch(':cartId/items/variant')
  replaceVariant(@Param('cartId') cartId: string, @Body() dto: ReplaceCartItemVariantDto) {
    return this.cartsService.replaceVariant(cartId, dto.oldVariantId, dto.newVariantId);
  }

  @Delete(':cartId/items')
  removeItem(@Param('cartId') cartId: string, @Body() dto: RemoveCartItemDto) {
    return this.cartsService.removeItem(cartId, dto.variantId);
  }

  @Delete(':cartId')
  clear(@Param('cartId') cartId: string) {
    return this.cartsService.clear(cartId);
  }
}
