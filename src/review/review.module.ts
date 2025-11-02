import { Module } from '@nestjs/common';
import { ReviewService } from './review.service';
import { ReviewController } from './review.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Review } from './entities/review.entity';
import { UserModule } from 'src/user/user.module';
import { MenuItemModule } from 'src/menu-item/menu-item.module';
import { UserService } from 'src/user/user.service';
import { MenuItemService } from 'src/menu-item/menu-item.service';
import { User } from 'src/user/entities/user.entity';
import { MenuItem } from 'src/menu-item/entities/menu-item.entity';
import { MigrationService } from 'src/migration/migration.service';
import { BusinessService } from 'src/business/business.service';
import { ProductService } from 'src/product/product.service';
import { Business } from 'src/business/entities/business.entity';
import { BusinessModule } from 'src/business/business.module';
import { ProductModule } from 'src/product/product.module';
import { Product } from 'src/product/entities/product.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Review,User,MenuItem,Business,Product]),UserModule,MenuItemModule,BusinessModule,ProductModule],
  controllers: [ReviewController],
  providers: [ReviewService,UserService,MenuItemService,MigrationService,BusinessService,ProductService],
})
export class ReviewModule {}
