import { Module } from '@nestjs/common';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { CategoryModule } from 'src/category/category.module';
import { SubCategory } from 'src/subcategory/entities/subcategory.entity';
import { Category } from 'src/category/entities/category.entity';
import { BusinessModule } from 'src/business/business.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, Category, SubCategory]),
    BusinessModule,
    CategoryModule,
    SubCategory,
  ],
  controllers: [ProductController],
  providers: [
    ProductService,
  ],
  exports: [ProductService, TypeOrmModule],
})
export class ProductModule {}
