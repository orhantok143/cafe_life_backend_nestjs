import { Module } from '@nestjs/common';
import { BusinessService } from './business.service';
import { BusinessController } from './business.controller';
import { Business } from './entities/business.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserModule } from 'src/user/user.module';
import { UserService } from 'src/user/user.service';
import { User } from 'src/user/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Business,User]),UserModule],
  controllers: [BusinessController],
  providers: [BusinessService,UserService],
  exports: [TypeOrmModule,BusinessService],
})
export class BusinessModule {}
