import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { BrandsModule } from '../brands/brands.module';

@Module({
  imports: [BrandsModule],
  providers: [AdminService],
  controllers: [AdminController],
})
export class AdminModule {}
