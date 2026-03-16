import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database/database.module';
import { RedisModule } from '../redis/redis.module';
import { TaskCanceledHandler } from './application/handlers/task-canceled.handler';
import { TaskCompletedHandler } from './application/handlers/task-completed.handler';
import { TaskFailedHandler } from './application/handlers/task-failed.handler';
import { PlansService } from './application/plans.service';
import { UsageService } from './application/usage.service';
import { PLAN_REPOSITORY } from './domain/ports/plan.repository.port';
import { USAGE_REPOSITORY } from './domain/ports/usage.repository.port';
import { PrismaPlanRepository } from './infrastructure/prisma-plan.repository';
import { PrismaUsageRepository } from './infrastructure/prisma-usage.repository';
import { UsageLimitGuard } from './presentation/guards/usage-limit.guard';
import { PlansController } from './presentation/plans.controller';

@Module({
  imports: [CqrsModule, DatabaseModule, RedisModule, AuthModule],
  controllers: [PlansController],
  providers: [
    PlansService,
    UsageService,
    UsageLimitGuard,
    TaskCompletedHandler,
    TaskFailedHandler,
    TaskCanceledHandler,
    { provide: PLAN_REPOSITORY, useClass: PrismaPlanRepository },
    { provide: USAGE_REPOSITORY, useClass: PrismaUsageRepository },
  ],
  exports: [PlansService, UsageService, UsageLimitGuard],
})
export class PlansModule {}
