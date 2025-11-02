import { Module } from '@nestjs/common';
import { TableService } from './table.service';
import { TableController } from './table.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RestaurantTable } from './entities/table.entity';
import { BusinessModule } from 'src/business/business.module';
import { MigrationService } from 'src/migration/migration.service';

@Module({
  imports:[TypeOrmModule.forFeature([RestaurantTable]),BusinessModule],
  controllers: [TableController],
  providers: [TableService,MigrationService],
  exports: [TableService, TypeOrmModule, MigrationService],
})
export class TableModule {}
