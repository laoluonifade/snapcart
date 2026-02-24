import { IsInt, IsString, Min } from 'class-validator';

export class AddCartItemDto {
  @IsString()
  productId!: string;

  @IsString()
  variantId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}

export class UpdateCartItemQuantityDto {
  @IsString()
  variantId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}

export class ReplaceCartItemVariantDto {
  @IsString()
  oldVariantId!: string;

  @IsString()
  newVariantId!: string;
}

export class RemoveCartItemDto {
  @IsString()
  variantId!: string;
}
