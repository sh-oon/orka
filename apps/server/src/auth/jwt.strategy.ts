import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { Strategy } from 'passport-jwt';
import type { DatabaseService } from '../database/database.service';

interface JwtPayload {
  sub: string;
  email: string;
}

function extractJwtFromCookieOrHeader(req: Request): string | null {
  // Try cookie first (BFF session)
  const cookieToken = req.cookies?.a2a_session;
  if (cookieToken) return cookieToken;

  // Fall back to Bearer token (API key / direct API access)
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
    private db: DatabaseService
  ) {
    super({
      jwtFromRequest: extractJwtFromCookieOrHeader,
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET', 'change-me-to-a-random-secret'),
    });
  }

  async validate(payload: JwtPayload) {
    const user = await this.db.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, name: true },
    });
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
