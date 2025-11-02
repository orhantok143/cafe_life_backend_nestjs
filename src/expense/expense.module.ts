import { Module } from '@nestjs/common';
import { ExpenseService } from './expense.service';
import { ExpenseController } from './expense.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Expense } from './entities/expense.entity';
import { BusinessModule } from 'src/business/business.module';
import { BusinessService } from 'src/business/business.service';
import { StaffModule } from 'src/staff/staff.module';
import { UserModule } from 'src/user/user.module';
import { StaffService } from 'src/staff/staff.service';
import { UserService } from 'src/user/user.service';
import { MigrationService } from 'src/migration/migration.service';
import { Business } from 'src/business/entities/business.entity';
import { User } from 'src/user/entities/user.entity';
import { Staff } from 'src/staff/entities/staff.entity';

@Module({
  imports: [ TypeOrmModule.forFeature([Expense,Staff,Business,User]), BusinessModule,StaffModule,UserModule ], // Add your entities here
  controllers: [ExpenseController],
  providers: [ExpenseService,BusinessService,StaffService,UserService,MigrationService],
})
export class ExpenseModule {}
