import { ForbiddenException, Inject, Injectable } from '@nestjs/common';
import { RedisService } from '../../redis/redis.service';
import type { UsageRepositoryPort } from '../domain/ports/usage.repository.port';
import { USAGE_REPOSITORY } from '../domain/ports/usage.repository.port';

@Injectable()
export class UsageService {
  constructor(
    @Inject(USAGE_REPOSITORY)
    private readonly usageRepository: UsageRepositoryPort,
    private readonly redis: RedisService
  ) {}

  async recordUsage(userId: string): Promise<void> {
    const today = this.todayDate();
    await this.usageRepository.upsertUsage(userId, today);
    await this.invalidateCache(userId);
  }

  async checkLimit(userId: string): Promise<void> {
    const user = await this.usageRepository.findUserWithPlan(userId);
    if (!user?.plan) return;

    const { dailyCount, monthlyCount } = await this.getUsage(userId);

    if (dailyCount >= user.plan.dailyLimit) {
      throw new ForbiddenException(`일일 사용 한도(${user.plan.dailyLimit}회)를 초과했습니다.`);
    }

    if (monthlyCount >= user.plan.monthlyLimit) {
      throw new ForbiddenException(`월간 사용 한도(${user.plan.monthlyLimit}회)를 초과했습니다.`);
    }
  }

  async checkAgentAccess(userId: string, agentId: string): Promise<void> {
    const user = await this.usageRepository.findUserWithPlanAgents(userId);
    if (!user?.plan) return;

    const allowedAgents = user.plan.agents;
    if (allowedAgents.length === 0) return;

    const isAllowed = allowedAgents.some((pa) => pa.agentId === agentId);
    if (!isAllowed) {
      throw new ForbiddenException('현재 플랜에서 이 에이전트를 사용할 수 없습니다.');
    }
  }

  async getUsage(userId: string): Promise<{
    dailyCount: number;
    monthlyCount: number;
  }> {
    const cacheKey = `usage:${userId}`;
    const cached = await this.redis.getClient().get(cacheKey);
    if (cached) return JSON.parse(cached);

    const today = this.todayDate();
    const monthStart = this.monthStartDate();

    const [dailyCount, monthlyCount] = await Promise.all([
      this.usageRepository.findDailyUsage(userId, today),
      this.usageRepository.aggregateMonthlyUsage(userId, monthStart),
    ]);

    const result = { dailyCount, monthlyCount };
    await this.redis.getClient().set(cacheKey, JSON.stringify(result), 'EX', 60);
    return result;
  }

  async getMyUsage(userId: string) {
    const user = await this.usageRepository.findUserWithPlanFull(userId);
    const { dailyCount, monthlyCount } = await this.getUsage(userId);

    return {
      plan: user?.plan ?? null,
      dailyCount,
      monthlyCount,
      dailyLimit: user?.plan?.dailyLimit ?? 0,
      monthlyLimit: user?.plan?.monthlyLimit ?? 0,
    };
  }

  /** @deprecated Use {@link getMyUsage} directly. */
  getUserUsage = this.getMyUsage.bind(this);

  async getUsageOverview() {
    const today = this.todayDate();
    const monthStart = this.monthStartDate();
    return this.usageRepository.getUsageOverview(today, monthStart);
  }

  private todayDate(): Date {
    const d = new Date();
    return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  }

  private monthStartDate(): Date {
    const d = new Date();
    return new Date(Date.UTC(d.getFullYear(), d.getMonth(), 1));
  }

  private async invalidateCache(userId: string): Promise<void> {
    await this.redis.getClient().del(`usage:${userId}`);
  }
}
