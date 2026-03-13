import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { Injectable } from '@nestjs/common';
import type { AuthenticatedRequest } from '../../../auth/domain/auth.types';
import { UsageService } from '../../application/usage.service';

@Injectable()
export class UsageLimitGuard implements CanActivate {
  constructor(private usageService: UsageService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (request.user) {
      const agentId = request.params?.agentId as string | undefined;
      if (agentId) {
        await this.usageService.checkAgentAccess(request.user.id, agentId);
      }
      await this.usageService.checkLimit(request.user.id);
    }
    return true;
  }
}
