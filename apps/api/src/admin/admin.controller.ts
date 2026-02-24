import { Body, Controller, Get, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../common/roles.decorator';
import { Role } from '../common/roles.enum';
import { RolesGuard } from '../common/roles.guard';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.PLATFORM_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Patch('brands/approve')
  approve(@Body() body: { brandId: string }) {
    return this.adminService.approveBrand(body.brandId);
  }

  @Patch('brands/suspend')
  suspend(@Body() body: { brandId: string }) {
    return this.adminService.suspendBrand(body.brandId);
  }

  @Get('revenue')
  revenue() {
    return this.adminService.platformRevenue();
  }

  @Get('orders')
  orders() {
    return this.adminService.allOrders();
  }

  @Post('categories')
  upsertCategory(@Body() body: { name: string; slug: string }) {
    return this.adminService.manageCategory(body.name, body.slug);
  }

  @Patch('featured-product')
  setFeatured(@Body() body: { productId: string; featured: boolean }) {
    return this.adminService.markFeatured(body.productId, body.featured);
  }
}
