import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { CreatePlanData, PlanRepositoryPort } from '../domain/ports/plan.repository.port';
import { PLAN_REPOSITORY } from '../domain/ports/plan.repository.port';
import type { ChangeUserPlanDto } from '../presentation/dto/change-user-plan.dto';
import type { CreatePlanDto } from '../presentation/dto/create-plan.dto';
import type { UpdatePlanDto } from '../presentation/dto/update-plan.dto';

@Injectable()
export class PlansService {
  constructor(
    @Inject(PLAN_REPOSITORY)
    private readonly planRepository: PlanRepositoryPort
  ) {}

  async findAll() {
    return this.planRepository.findAll();
  }

  async findOne(id: string) {
    const plan = await this.planRepository.findOne(id);
    if (!plan) throw new NotFoundException('Plan not found');
    return plan;
  }

  async create(dto: CreatePlanDto) {
    if (dto.isDefault) {
      await this.planRepository.clearDefault();
    }

    const data: CreatePlanData = {
      name: dto.name,
      slug: dto.slug,
      description: dto.description ?? '',
      dailyLimit: dto.dailyLimit,
      monthlyLimit: dto.monthlyLimit,
      isDefault: dto.isDefault ?? false,
      sortOrder: dto.sortOrder ?? 0,
    };

    return this.planRepository.create(data);
  }

  async update(id: string, dto: UpdatePlanDto) {
    await this.findOne(id);

    if (dto.isDefault) {
      await this.planRepository.clearDefault();
    }

    return this.planRepository.update(id, dto);
  }

  async remove(id: string) {
    const plan = await this.findOne(id);

    if (plan.isDefault) {
      throw new BadRequestException('Cannot delete the default plan');
    }

    const defaultPlan = await this.planRepository.findDefault();
    if (defaultPlan) {
      await this.planRepository.migrateUsersToPlan(id, defaultPlan.id);
    }

    await this.planRepository.remove(id);
  }

  async assignAgents(planId: string, agentIds: string[]) {
    await this.findOne(planId);
    await this.planRepository.assignAgents(planId, agentIds);
    return this.findOne(planId);
  }

  async changeUserPlan(userId: string, dto: ChangeUserPlanDto) {
    const plan = await this.planRepository.findOne(dto.planId);
    if (!plan) throw new NotFoundException('Plan not found');
    return this.planRepository.changeUserPlan(userId, dto.planId);
  }

  async findDefaultPlan() {
    return this.planRepository.findDefault();
  }

  async findUsersWithPlan(page: number, limit: number) {
    const skip = (page - 1) * limit;
    const { users, total } = await this.planRepository.findUsersWithPlan(skip, limit);

    return {
      data: users,
      total,
      page,
      limit,
    };
  }
}
