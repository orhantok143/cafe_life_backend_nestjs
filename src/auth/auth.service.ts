import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../user/user.service';
import * as bcrypt from 'bcrypt';
import { LoginDto } from './dto/login.dto';
import { StaffService } from 'src/staff/staff.service';
import { BusinessService } from 'src/business/business.service';
@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly staffService:StaffService,
    private readonly businessService:BusinessService
  ) {}

  async validateUser(identifier: string, pass: string) {
    const user = await this.userService.findByEmail(identifier);
    if (user && await bcrypt.compare(pass, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    throw new UnauthorizedException('Geçersiz kimlik bilgileri');
  }

  async login(login:LoginDto) {
    const {identifier,password}=login
    if (!identifier || !password) {
      throw new UnauthorizedException('Geçersiz kimlik bilgileri.');
    }
    const user = await this.validateUser(identifier,password)   

    const payload = { sub: user.userId, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user,
    };
  }
  
  async logout() {
    // Eğer token'ı stateless tutuyorsan, logout sadece frontend tarafında token silmek olur.
    return { message: 'Oturum kapatıldı' };
  }


  async loginStaff(businessId:string,body:any){
    const {password} = body

    const business = await this.businessService.findOneBusiness(businessId)

    if (!business) {
      throw new NotFoundException("Business not found")
    }

    const staff = await this.staffService.findStaffWithPassword({ businessId, password })
   const payload = { sub: staff.staffId, department: staff.department, role: staff.role };
    return {
      access_token: this.jwtService.sign(payload),
      staff,
    };
  }
}

