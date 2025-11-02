import { MigrationService } from './../migration/migration.service';
import { Module } from '@nestjs/common';
import { CurrentService } from './current.service';
import { CurrentController } from './current.controller';
import { BusinessModule } from 'src/business/business.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Current } from './entities/current.entity';
import { Business } from 'src/business/entities/business.entity';
import { BusinessService } from 'src/business/business.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Current,Business]), // Add Current entity here if needed
    BusinessModule],
  controllers: [CurrentController],
  providers: [CurrentService,BusinessService,MigrationService],
  exports: [CurrentService, TypeOrmModule.forFeature([Current])], // Export CurrentService and Current entity
})
export class CurrentModule {}


