import { Controller, Get, NotFoundException, Param, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/domain/auth.types';
import { JwtAuthGuard } from '../auth/presentation/guards/jwt-auth.guard';
import { SDUIService } from './sdui.service';

@ApiTags('SDUI')
@ApiBearerAuth('jwt')
@Controller('sdui')
@UseGuards(JwtAuthGuard)
export class SDUIController {
  constructor(private readonly sduiService: SDUIService) {}

  @Get('screens')
  @ApiOperation({ summary: 'List available SDUI screen IDs' })
  @ApiResponse({ status: 200, description: 'Array of screen IDs' })
  getAvailableScreens() {
    return this.sduiService.getAvailableScreens();
  }

  @Get('screens/:screenId')
  @ApiOperation({ summary: 'Get an SDUI screen by ID' })
  @ApiParam({ name: 'screenId', description: 'Screen ID (e.g. agent-overview, task-monitor)' })
  @ApiResponse({ status: 200, description: 'SDUI screen with component tree' })
  @ApiResponse({ status: 404, description: 'Screen not found' })
  async getScreen(@Param('screenId') screenId: string, @Req() req: AuthenticatedRequest) {
    const userId = req.user.id;
    const screen = await this.sduiService.getScreen(screenId, userId);

    if (!screen) {
      throw new NotFoundException(`Screen "${screenId}" not found`);
    }

    return screen;
  }
}
