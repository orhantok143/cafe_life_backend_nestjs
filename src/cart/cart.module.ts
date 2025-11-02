import { Module } from '@nestjs/common';
import { CartService } from './cart.service';
import { CartController } from './cart.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Cart } from './entities/cart.entity';
import { MenuItemModule } from 'src/menu-item/menu-item.module';
import { MenuItemService } from 'src/menu-item/menu-item.service';
import { BusinessModule } from 'src/business/business.module';
import { BusinessService } from 'src/business/business.service';
import { ProductModule } from 'src/product/product.module';
import { ProductService } from 'src/product/product.service';

@Module({
  imports:[TypeOrmModule.forFeature([Cart]),

  MenuItemModule,
  BusinessModule,
  ProductModule
],
  controllers: [CartController],
  providers: [CartService,MenuItemService,BusinessService,ProductService],
})
export class CartModule {}
