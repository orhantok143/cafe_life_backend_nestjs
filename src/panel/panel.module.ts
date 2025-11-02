import { MigrationService } from './../migration/migration.service';
import { Module } from '@nestjs/common';
import { PanelService } from './panel.service';
import { PanelController } from './panel.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Panel } from './entities/panel.entity';
import { BusinessService } from 'src/business/business.service';
import { BusinessModule } from 'src/business/business.module';

@Module({
  imports:[
    TypeOrmModule.forFeature([Panel]),
    BusinessModule
  ],
  controllers: [PanelController],
  providers: [PanelService,BusinessService,MigrationService],
})
export class PanelModule {}
