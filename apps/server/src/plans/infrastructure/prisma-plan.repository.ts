import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import type {
  CreatePlanData,
  PlanRepositoryPort,
  PlanWithAgents,
  PlanWithCounts,
  UpdatePlanData,
  UserWithPlan,
} from '../domain/ports/plan.repository.port';

@Injectable()
export class PrismaPlanRepository implements PlanRepositoryPort {
  constructor(private db: DatabaseService) {}

  async findAll(): Promise<PlanWithCounts[]> {
    return this.db.plan.findMany({
      include: { _count: { select: { users: true, agents: true } } },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: string): Promise<PlanWithAgents | null> {
    return this.db.plan.findUnique({
      where: { id },
      include: {
        agents: { include: { agent: true } },
        _count: { select: { users: true } },
      },
    });
  }

  async create(data: CreatePlanData): Promise<PlanWithCounts> {
    const plan = await this.db.plan.create({ data });
    return this.db.plan.findUniqueOrThrow({
      where: { id: plan.id },
      include: { _count: { select: { users: true, agents: true } } },
    });
  }

  async update(id: string, data: UpdatePlanData): Promise<PlanWithCounts> {
    return this.db.plan.update({
      where: { id },
      data,
      include: { _count: { select: { users: true, agents: true } } },
    });
  }

  async remove(id: string): Promise<void> {
    await this.db.plan.delete({ where: { id } });
  }

  async clearDefault(): Promise<void> {
    await this.db.plan.updateMany({
      where: { isDefault: true },
      data: { isDefault: false },
    });
  }

  async findDefault(): Promise<{ id: string } | null> {
    return this.db.plan.findFirst({
      where: { isDefault: true },
      select: { id: true },
    });
  }

  async assignAgents(planId: string, agentIds: string[]): Promise<void> {
    await this.db.planAgent.deleteMany({ where: { planId } });
    if (agentIds.length > 0) {
      await this.db.planAgent.createMany({
        data: agentIds.map((agentId) => ({ planId, agentId })),
        skipDuplicates: true,
      });
    }
  }

  async changeUserPlan(
    userId: string,
    planId: string
  ): Promise<{ id: string; email: string; name: string | null; planId: string | null }> {
    return this.db.user.update({
      where: { id: userId },
      data: { planId },
      select: { id: true, email: true, name: true, planId: true },
    });
  }

  async migrateUsersToPlan(fromPlanId: string, toPlanId: string): Promise<void> {
    await this.db.user.updateMany({
      where: { planId: fromPlanId },
      data: { planId: toPlanId },
    });
  }

  async findUsersWithPlan(
    skip: number,
    limit: number
  ): Promise<{ users: UserWithPlan[]; total: number }> {
    const [users, total] = await Promise.all([
      this.db.user.findMany({
        skip,
        take: limit,
        include: { plan: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.db.user.count(),
    ]);

    return {
      users: users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        plan: u.plan,
        createdAt: u.createdAt,
      })),
      total,
    };
  }
}
