import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/roles.decorator';
import { Role } from '../common/roles.enum';
import { RolesGuard } from '../common/roles.guard';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto';

@ApiTags('Products')
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Get('marketplace')
  listMarketplace(
    @Query('category') category?: string,
    @Query('brand') brand?: string,
    @Query('size') size?: string,
    @Query('color') color?: string,
    @Query('minPrice') minPrice?: string,
    @Query('maxPrice') maxPrice?: string,
    @Query('sort') sort?: 'newest' | 'price_low_high' | 'popularity',
    @Query('q') q?: string,
  ) {
    return this.productsService.listMarketplace({
      category,
      brand,
      size,
      color,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort,
      q,
    });
  }

  @Get('trending')
  trending() {
    return this.productsService.getTrending();
  }

  @Get('new-arrivals')
  newArrivals() {
    return this.productsService.getNewArrivals();
  }

  @Get('featured')
  featured() {
    return this.productsService.getFeatured();
  }

  @Get('brand')
  listByBrand(@Query('slug') slug: string) {
    return this.productsService.listByBrandSlug(slug);
  }

  @Get(':id')
  byId(@Param('id') id: string) {
    return this.productsService.getById(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.BRAND_ADMIN, Role.BRAND_STAFF)
  @Post()
  create(@Req() req: { user: { brandId?: string } }, @Body() dto: CreateProductDto) {
    return this.productsService.create(req.user.brandId!, dto);
  }
}
