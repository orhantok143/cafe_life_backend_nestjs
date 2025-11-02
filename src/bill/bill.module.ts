import { Module } from '@nestjs/common';
import { BillService } from './bill.service';
import { BillController } from './bill.controller';
import { MigrationService } from 'src/migration/migration.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Bill } from './entities/bill.entity';
import { BusinessModule } from 'src/business/business.module';
import { BusinessService } from 'src/business/business.service';
import { User } from 'src/user/entities/user.entity';
import { UserModule } from 'src/user/user.module';
import { UserService } from 'src/user/user.service';
import { CurrentModule } from 'src/current/current.module';
import { CurrentService } from 'src/current/current.service';
import { Business } from 'src/business/entities/business.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Bill,Business]),
    BusinessModule,
    UserModule,
    CurrentModule
  ],
  
  controllers: [BillController],
  providers: [BillService,MigrationService,BusinessService,UserService,CurrentService],
  
})
export class BillModule {}
