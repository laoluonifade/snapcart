import { IsOptional, IsString } from 'class-validator';

export class CheckoutDto {
  @IsString()
  cartId!: string;

  @IsString()
  addressLine1!: string;

  @IsOptional()
  @IsString()
  addressLine2?: string;

  @IsString()
  city!: string;

  @IsString()
  state!: string;

  @IsString()
  country!: string;

  @IsString()
  postalCode!: string;
}

export class UpdateOrderStatusDto {
  @IsString()
  status!: 'PREPARING' | 'OUT_FOR_DELIVERY' | 'DELIVERED' | 'CANCELLED';
}
