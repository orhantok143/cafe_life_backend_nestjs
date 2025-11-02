import { Controller, Post, Body, Param} from '@nestjs/common';
import { AuthService } from './auth.service';
import { Public } from 'src/common/decorator/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  async login(@Body() body: { identifier: string; password: string }) {
    return this.authService.login(body);
  }

  @Post('logout')
  async logout() {
    return this.authService.logout();
  }

  @Public()
   @Post(':businessId/login')
  async loginStaff(@Param('businessId') businessId:string,@Body() body:any ) {
    return this.authService.loginStaff(businessId,body)
  }
}


