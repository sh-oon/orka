import { ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      // Still attempt JWT validation to populate req.user when a valid token is present,
      // but don't fail if the token is missing or invalid.
      try {
        await super.canActivate(context);
      } catch {
        // Ignore — public route allows unauthenticated access
      }
      return true;
    }

    return super.canActivate(context) as Promise<boolean>;
  }
}
