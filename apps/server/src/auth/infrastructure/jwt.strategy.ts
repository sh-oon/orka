import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { Strategy } from 'passport-jwt';
import { AuthService } from '../application/auth.service';
import { AUTH_REPOSITORY, type AuthRepositoryPort } from '../domain/ports/auth.repository.port';

interface JwtPayload {
  sub: string;
}

function extractJwtFromCookieOrHeader(req: Request): string | null {
  const cookieToken = req.cookies?.orka_session;
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    return authHeader.slice(7);
  }

  return null;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    @Inject(AUTH_REPOSITORY) private authRepository: AuthRepositoryPort,
    private authService: AuthService
  ) {
    super({
      jwtFromRequest: extractJwtFromCookieOrHeader,
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET', 'change-me-to-a-random-secret'),
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.authRepository.findUserById(payload.sub);
    if (!user) {
      throw new UnauthorizedException();
    }
    return this.authService.decryptUser(user);
  }
}
