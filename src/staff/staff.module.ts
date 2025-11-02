import { Module } from '@nestjs/common';
import { StaffService } from './staff.service';
import { StaffController } from './staff.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Staff } from './entities/staff.entity';
import { BusinessModule } from 'src/business/business.module';
import { BusinessService } from 'src/business/business.service';
import { Business } from 'src/business/entities/business.entity';

@Module({
  imports:[TypeOrmModule.forFeature([Staff,Business]),BusinessModule],
  controllers: [StaffController],
  providers: [StaffService,BusinessService],
  exports:[TypeOrmModule]
})
export class StaffModule {}
