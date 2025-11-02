import { Module } from '@nestjs/common';
import { MenuItemService } from './menu-item.service';
import { MenuItemController } from './menu-item.controller';
import { BusinessService } from 'src/business/business.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuItem } from './entities/menu-item.entity';
import { Business } from 'src/business/entities/business.entity';
import { Product } from 'src/product/entities/product.entity';
import { StaffService } from 'src/staff/staff.service';
import { Staff } from 'src/staff/entities/staff.entity';
import { BusinessModule } from 'src/business/business.module';
import { PartitionModule } from 'src/common/global.module';
import { MigrationService } from 'src/migration/migration.service';
import { ProductModule } from 'src/product/product.module';
import { ProductService } from 'src/product/product.service';

@Module({
  imports:[TypeOrmModule.forFeature([MenuItem,Business,Product,Staff]),BusinessModule,PartitionModule,ProductModule],
  controllers: [MenuItemController],
  providers: [MenuItemService,BusinessService,StaffService,MigrationService,ProductService],
  exports: [MenuItemService, BusinessService, StaffService, MigrationService,TypeOrmModule],
})
export class MenuItemModule {}
