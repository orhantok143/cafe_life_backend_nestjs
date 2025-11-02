import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull'; // ✅ DOĞRU OLAN BU
import { OrderService } from './order.service';
import { OrderController } from './order.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/orderItem.entity';
import { MenuItem } from 'src/menu-item/entities/menu-item.entity';
import { User } from 'src/user/entities/user.entity';
import { Staff } from 'src/staff/entities/staff.entity';

import { OrderProcessor } from './order.processor';
import { MenuItemModule } from 'src/menu-item/menu-item.module';
import { StaffModule } from 'src/staff/staff.module';
import { UserModule } from 'src/user/user.module';
import { BusinessModule } from 'src/business/business.module';
import { ProductModule } from 'src/product/product.module';
import { TableModule } from 'src/table/table.module';

import { UserService } from 'src/user/user.service';
import { MenuItemService } from 'src/menu-item/menu-item.service';
import { BusinessService } from 'src/business/business.service';
import { StaffService } from 'src/staff/staff.service';
import { ProductService } from 'src/product/product.service';
import { WebsocketGateway } from 'src/websocket/websocket.gateway';

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'orders',
      redis: {
        host: '127.0.0.1',
        port: 6379,
      },
    }),
    TypeOrmModule.forFeature([
      Order,
      OrderItem,
      MenuItem,
      User,
      Staff,
    ]),
    MenuItemModule,
    StaffModule,
    UserModule,
    BusinessModule,
    ProductModule,
    TableModule,
  ],
  controllers: [OrderController],
  providers: [
    OrderService,
    UserService,
    MenuItemService,
    BusinessService,
    StaffService,
    ProductService,
    WebsocketGateway,
    OrderProcessor,
  ],
  exports: [TypeOrmModule],
})
export class OrderModule {}
