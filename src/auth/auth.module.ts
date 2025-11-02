import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { UserModule } from '../user/user.module';
import { StaffModule } from 'src/staff/staff.module';
import { StaffService } from 'src/staff/staff.service';
import { BusinessModule } from 'src/business/business.module';
import { BusinessService } from 'src/business/business.service';

@Module({
  imports: [
    UserModule,
    PassportModule,
    JwtModule.register({
      secret: 'ineffable',
      signOptions: { expiresIn: '1d' },
    }),
    StaffModule,
    BusinessModule
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy,StaffService,BusinessService],
})
export class AuthModule {}
