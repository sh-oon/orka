import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { DatabaseModule } from '../database/database.module';
import { RedisModule } from '../redis/redis.module';
import { UsageLimitGuard } from './guards/usage-limit.guard';
import { PlansController } from './plans.controller';
import { PlansService } from './plans.service';
import { UsageService } from './usage.service';

@Module({
  imports: [DatabaseModule, RedisModule, AuthModule],
  controllers: [PlansController],
  providers: [PlansService, UsageService, UsageLimitGuard],
  exports: [PlansService, UsageService, UsageLimitGuard],
})
export class PlansModule {}
