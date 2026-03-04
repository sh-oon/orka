import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import type { ChangeUserPlanDto } from './dto/change-user-plan.dto';
import type { CreatePlanDto } from './dto/create-plan.dto';
import type { UpdatePlanDto } from './dto/update-plan.dto';

@Injectable()
export class PlansService {
  constructor(private db: DatabaseService) {}

  async findAll() {
    return this.db.plan.findMany({
      include: { _count: { select: { users: true, agents: true } } },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findOne(id: string) {
    const plan = await this.db.plan.findUnique({
      where: { id },
      include: {
        agents: { include: { agent: true } },
        _count: { select: { users: true } },
      },
    });
    if (!plan) throw new NotFoundException('Plan not found');
    return plan;
  }

  async create(dto: CreatePlanDto) {
    if (dto.isDefault) {
      await this.db.plan.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }
    return this.db.plan.create({
      data: {
        name: dto.name,
        slug: dto.slug,
        description: dto.description ?? '',
        dailyLimit: dto.dailyLimit,
        monthlyLimit: dto.monthlyLimit,
        isDefault: dto.isDefault ?? false,
        sortOrder: dto.sortOrder ?? 0,
      },
    });
  }

  async update(id: string, dto: UpdatePlanDto) {
    await this.findOne(id);
    if (dto.isDefault) {
      await this.db.plan.updateMany({
        where: { isDefault: true },
        data: { isDefault: false },
      });
    }
    return this.db.plan.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    const plan = await this.findOne(id);
    if (plan.isDefault) {
      throw new BadRequestException('Cannot delete the default plan');
    }
    const defaultPlan = await this.db.plan.findFirst({
      where: { isDefault: true },
    });
    if (defaultPlan) {
      await this.db.user.updateMany({
        where: { planId: id },
        data: { planId: defaultPlan.id },
      });
    }
    return this.db.plan.delete({ where: { id } });
  }

  async assignAgents(planId: string, agentIds: string[]) {
    await this.findOne(planId);
    await this.db.planAgent.deleteMany({ where: { planId } });
    if (agentIds.length > 0) {
      await this.db.planAgent.createMany({
        data: agentIds.map((agentId) => ({ planId, agentId })),
        skipDuplicates: true,
      });
    }
    return this.findOne(planId);
  }

  async changeUserPlan(userId: string, dto: ChangeUserPlanDto) {
    const plan = await this.db.plan.findUnique({
      where: { id: dto.planId },
    });
    if (!plan) throw new NotFoundException('Plan not found');
    return this.db.user.update({
      where: { id: userId },
      data: { planId: dto.planId },
      select: { id: true, email: true, name: true, planId: true },
    });
  }

  async findDefaultPlan() {
    return this.db.plan.findFirst({ where: { isDefault: true } });
  }

  async findUsersWithPlan(page: number, limit: number) {
    const skip = (page - 1) * limit;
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
      data: users.map((u) => ({
        id: u.id,
        email: u.email,
        name: u.name,
        plan: u.plan,
        createdAt: u.createdAt,
      })),
      total,
      page,
      limit,
    };
  }
}
