import { PartitionService } from 'src/common/services/partitionService';
import { RolesGuard } from './auth/roles.guard';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';
import { ProductModule } from './product/product.module';
import { OrderModule } from './order/order.module';
import { BusinessModule } from './business/business.module';
import { StaffModule } from './staff/staff.module';
import { User } from './user/entities/user.entity';
import { Business } from './business/entities/business.entity';
import { Staff } from './staff/entities/staff.entity';
import { Order } from './order/entities/order.entity';
import { Product } from './product/entities/product.entity';
import { MenuItemModule } from './menu-item/menu-item.module';
import { MenuItem } from './menu-item/entities/menu-item.entity';
import { TableModule } from './table/table.module';
import { RestaurantTable } from './table/entities/table.entity';
import { AuthModule } from './auth/auth.module';
import { ExpenseModule } from './expense/expense.module';
import { CurrentModule } from './current/current.module';
import { BillModule } from './bill/bill.module';
import { Expense } from './expense/entities/expense.entity';
import { Bill } from './bill/entities/bill.entity';
import { Current } from './current/entities/current.entity';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { LoggingInterceptor } from './common/interceptor/logging.interceptor';
import { CategoryModule } from './category/category.module';
import { SubcategoryModule } from './subcategory/subcategory.module';
import { Category } from './category/entities/category.entity';
import { SubCategory } from './subcategory/entities/subcategory.entity';
import { PanelModule } from './panel/panel.module';
import { Panel } from './panel/entities/panel.entity';
import { UploadController } from './common/controllers/uploadController';
import { WebsocketGateway } from './websocket/websocket.gateway';
import { ReviewModule } from './review/review.module';
import { Review } from './review/entities/review.entity';
import { OrderItem } from './order/entities/orderItem.entity';
import { CartModule } from './cart/cart.module';
import { Cart } from './cart/entities/cart.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost', // PostgreSQL sunucu adresi
      port: 5432, // PostgreSQL portu
      username: 'postgres', // Kullanıcı adı
      password: 'cafelife', // Şifre
      database: 'cafelife_DB', // Kullanılacak veritabanı
      entities: [
        User,
        Business,
        Category,
        SubCategory,
        Product,
        MenuItem,
        Review,
        RestaurantTable,
        Staff,
        OrderItem,
        Order,
        Expense,
        Current,
        Bill,
        Panel,
        Cart,
      ],
      synchronize: true,
    }),
    UserModule,
    AuthModule,
    CategoryModule,
    SubcategoryModule,
    ProductModule,
    BusinessModule,
    MenuItemModule,
    ReviewModule,
    TableModule,
    StaffModule,
    OrderModule,
    ExpenseModule,
    CurrentModule,
    BillModule,
    PanelModule,
    CartModule,
  ],
  controllers: [AppController, UploadController],
  providers: [
    AppService,
    PartitionService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    WebsocketGateway,
  ],
})
export class AppModule {}
