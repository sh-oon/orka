import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import type {
  UsageOverview,
  UsageRepositoryPort,
  UserPlan,
  UserPlanFull,
  UserPlanWithAgents,
} from '../domain/ports/usage.repository.port';

@Injectable()
export class PrismaUsageRepository implements UsageRepositoryPort {
  constructor(private db: DatabaseService) {}

  async upsertUsage(userId: string, date: Date): Promise<void> {
    await this.db.usageRecord.upsert({
      where: { userId_date: { userId, date } },
      create: { userId, date, count: 1 },
      update: { count: { increment: 1 } },
    });
  }

  async findDailyUsage(userId: string, date: Date): Promise<number> {
    const record = await this.db.usageRecord.findUnique({
      where: { userId_date: { userId, date } },
    });
    return record?.count ?? 0;
  }

  async aggregateMonthlyUsage(userId: string, monthStart: Date): Promise<number> {
    const result = await this.db.usageRecord.aggregate({
      where: { userId, date: { gte: monthStart } },
      _sum: { count: true },
    });
    return result._sum.count ?? 0;
  }

  async findUserWithPlan(userId: string): Promise<UserPlan | null> {
    return this.db.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
  }

  async findUserWithPlanAgents(userId: string): Promise<UserPlanWithAgents | null> {
    return this.db.user.findUnique({
      where: { id: userId },
      include: {
        plan: {
          include: { agents: { select: { agentId: true } } },
        },
      },
    });
  }

  async findUserWithPlanFull(userId: string): Promise<UserPlanFull | null> {
    return this.db.user.findUnique({
      where: { id: userId },
      include: { plan: true },
    });
  }

  async getUsageOverview(today: Date, monthStart: Date): Promise<UsageOverview> {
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
}
