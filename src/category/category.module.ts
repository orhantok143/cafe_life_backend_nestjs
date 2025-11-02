import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './entities/category.entity';
import { BusinessModule } from 'src/business/business.module';
import { MigrationService } from 'src/migration/migration.service';

@Module({
  imports: [TypeOrmModule.forFeature([Category]),BusinessModule],
  controllers: [CategoryController],
  providers: [CategoryService,MigrationService],
  exports: [CategoryService,TypeOrmModule],
})
export class CategoryModule {}
