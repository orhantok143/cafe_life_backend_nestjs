import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: 'ineffable',
    });
  }

  async validate(payload:any) {
    if (payload.role === 'Admin' || payload.role === 'SuperAdmin' || payload.role === 'User') {
      return { userId: payload.sub, email: payload.email, role: payload.role };
    }
    if (
      payload.role === 'kasiyer' ||
      payload.role === 'garson' ||
      payload.role === 'asci'
    ) {
      return { staffId: payload.sub, department: payload.department, role: payload.role };
    }
  }
}
