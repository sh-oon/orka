export const USAGE_REPOSITORY = Symbol('USAGE_REPOSITORY');

export interface UserPlan {
  id: string;
  plan: {
    dailyLimit: number;
    monthlyLimit: number;
  } | null;
}

export interface UserPlanWithAgents {
  id: string;
  plan: {
    agents: { agentId: string }[];
  } | null;
}

export interface UserPlanFull {
  id: string;
  plan: {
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
  } | null;
}

export interface UsageCounts {
  dailyCount: number;
  monthlyCount: number;
}

export interface UsageOverview {
  todayRequests: number;
  monthlyRequests: number;
  activeUsers: number;
}

export interface UsageRepositoryPort {
  upsertUsage(userId: string, date: Date): Promise<void>;
  findDailyUsage(userId: string, date: Date): Promise<number>;
  aggregateMonthlyUsage(userId: string, monthStart: Date): Promise<number>;
  findUserWithPlan(userId: string): Promise<UserPlan | null>;
  findUserWithPlanAgents(userId: string): Promise<UserPlanWithAgents | null>;
  findUserWithPlanFull(userId: string): Promise<UserPlanFull | null>;
  getUsageOverview(today: Date, monthStart: Date): Promise<UsageOverview>;
}
