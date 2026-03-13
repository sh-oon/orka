export const PLAN_REPOSITORY = Symbol('PLAN_REPOSITORY');

export interface PlanWithCounts {
  id: string;
  name: string;
  slug: string;
  description: string;
  dailyLimit: number;
  monthlyLimit: number;
  isDefault: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  _count: { users: number; agents: number };
}

export interface PlanWithAgents {
  id: string;
  name: string;
  slug: string;
  description: string;
  dailyLimit: number;
  monthlyLimit: number;
  isDefault: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
  agents: { agent: { id: string; name: string } }[];
  _count: { users: number };
}

export interface CreatePlanData {
  name: string;
  slug: string;
  description: string;
  dailyLimit: number;
  monthlyLimit: number;
  isDefault: boolean;
  sortOrder: number;
}

export interface UpdatePlanData {
  name?: string;
  slug?: string;
  description?: string;
  dailyLimit?: number;
  monthlyLimit?: number;
  isDefault?: boolean;
  isActive?: boolean;
  sortOrder?: number;
}

export interface UserWithPlan {
  id: string;
  email: string;
  name: string | null;
  plan: { id: string; name: string; slug: string } | null;
  createdAt: Date;
}

export interface PlanRepositoryPort {
  findAll(): Promise<PlanWithCounts[]>;
  findOne(id: string): Promise<PlanWithAgents | null>;
  create(data: CreatePlanData): Promise<PlanWithCounts>;
  update(id: string, data: UpdatePlanData): Promise<PlanWithCounts>;
  remove(id: string): Promise<void>;
  clearDefault(): Promise<void>;
  findDefault(): Promise<{ id: string } | null>;
  assignAgents(planId: string, agentIds: string[]): Promise<void>;
  changeUserPlan(
    userId: string,
    planId: string
  ): Promise<{ id: string; email: string; name: string | null; planId: string | null }>;
  migrateUsersToPlan(fromPlanId: string, toPlanId: string): Promise<void>;
  findUsersWithPlan(skip: number, limit: number): Promise<{ users: UserWithPlan[]; total: number }>;
}
