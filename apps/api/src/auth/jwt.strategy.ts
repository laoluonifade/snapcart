import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Role } from '../common/roles.enum';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET ?? 'replace_me',
    });
  }

  validate(payload: { sub: string; email: string; role: Role; brandId?: string }): {
    userId: string;
    email: string;
    role: Role;
    brandId?: string;
  } {
    return {
      userId: payload.sub,
      email: payload.email,
      role: payload.role,
      brandId: payload.brandId,
    };
  }
}
