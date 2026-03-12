import { ForbiddenException, Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class UsageService {
  constructor(
    private db: DatabaseService,
    private redis: RedisService
  ) {}

  async recordUsage(userId: string): Promise<void> {
    const today = this.todayDate();
    await this.db.usageRecord.upsert({
      where: { userId_date: { userId, date: today } },
      create: { userId, date: today, count: 1 },
      update: { count: { increment: 1 } },
    });
    await this.invalidateCache(userId);
  }

  async checkLimit(userId: string): Promise<void> {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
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
    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: {
        plan: {
          include: { agents: { select: { agentId: true } } },
        },
      },
    });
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

    const [dailyRecord, monthlyAgg] = await Promise.all([
      this.db.usageRecord.findUnique({
        where: { userId_date: { userId, date: today } },
      }),
      this.db.usageRecord.aggregate({
        where: { userId, date: { gte: monthStart } },
        _sum: { count: true },
      }),
    ]);

    const result = {
      dailyCount: dailyRecord?.count ?? 0,
      monthlyCount: monthlyAgg._sum.count ?? 0,
    };

    await this.redis.getClient().set(cacheKey, JSON.stringify(result), 'EX', 60);
    return result;
  }

  async getMyUsage(userId: string) {
    const user = await this.db.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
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

    const [todayAgg, monthAgg, activeUsers] = await Promise.all([
      this.db.usageRecord.aggregate({
        where: { date: today },
        _sum: { count: true },
      }),
      this.db.usageRecord.aggregate({
        where: { date: { gte: monthStart } },
        _sum: { count: true },
      }),
      this.db.usageRecord.groupBy({
        by: ['userId'],
        where: { date: { gte: monthStart } },
      }),
    ]);

    return {
      todayRequests: todayAgg._sum.count ?? 0,
      monthlyRequests: monthAgg._sum.count ?? 0,
      activeUsers: activeUsers.length,
    };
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
