import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../../auth/domain/auth.types';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { PlansService } from '../application/plans.service';
import { UsageService } from '../application/usage.service';
import { ChangeUserPlanDto } from './dto/change-user-plan.dto';
import { CreatePlanDto } from './dto/create-plan.dto';
import { UpdatePlanDto } from './dto/update-plan.dto';

@ApiTags('Plans')
@ApiBearerAuth('jwt')
@Controller('plans')
@UseGuards(JwtAuthGuard)
export class PlansController {
  constructor(
    private plansService: PlansService,
    private usageService: UsageService
  ) {}

  // --- Static routes (must be declared before :id) ---

  @Get()
  @ApiOperation({ summary: 'List all plans' })
  findAll() {
    return this.plansService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Create a plan' })
  create(@Body() dto: CreatePlanDto) {
    return this.plansService.create(dto);
  }

  @Get('me/usage')
  @ApiOperation({ summary: 'Get current user usage' })
  getMyUsage(@Req() req: AuthenticatedRequest) {
    return this.usageService.getMyUsage(req.user.id);
  }

  @Get('usage/overview')
  @ApiOperation({ summary: 'Admin usage overview' })
  getUsageOverview() {
    return this.usageService.getUsageOverview();
  }

  @Get('users')
  @ApiOperation({ summary: 'List users with plans (paginated)' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findUsers(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.plansService.findUsersWithPlan(Number(page) || 1, Number(limit) || 20);
  }

  @Patch('users/:userId')
  @ApiOperation({ summary: 'Change user plan' })
  changeUserPlan(@Param('userId') userId: string, @Body() dto: ChangeUserPlanDto) {
    return this.plansService.changeUserPlan(userId, dto);
  }

  @Get('users/:userId/usage')
  @ApiOperation({ summary: 'Get specific user usage' })
  getUserUsage(@Param('userId') userId: string) {
    return this.usageService.getUserUsage(userId);
  }

  // --- Dynamic :id routes (must be last) ---

  @Get(':id')
  @ApiOperation({ summary: 'Get plan details' })
  findOne(@Param('id') id: string) {
    return this.plansService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a plan' })
  update(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.plansService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a plan' })
  remove(@Param('id') id: string) {
    return this.plansService.remove(id);
  }

  @Put(':id/agents')
  @ApiOperation({ summary: 'Assign agents to a plan' })
  assignAgents(@Param('id') id: string, @Body('agentIds') agentIds: string[]) {
    return this.plansService.assignAgents(id, agentIds);
  }
}
