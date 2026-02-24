import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BrandsService } from './brands.service';

@ApiTags('Brands')
@Controller('brands')
export class BrandsController {
  constructor(private readonly brandsService: BrandsService) {}

  @Get('featured')
  featured() {
    return this.brandsService.listFeatured();
  }

  @Get(':slug')
  bySlug(@Param('slug') slug: string) {
    return this.brandsService.getBySlug(slug);
  }
}
