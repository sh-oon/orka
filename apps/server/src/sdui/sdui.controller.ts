import { Controller, Get, NotFoundException, Param, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/types';
import type { SDUIService } from './sdui.service';

@Controller('sdui')
@UseGuards(JwtAuthGuard)
export class SDUIController {
  constructor(private readonly sduiService: SDUIService) {}

  /** GET /sdui/screens - Returns list of available screen IDs. */
  @Get('screens')
  getAvailableScreens() {
    return this.sduiService.getAvailableScreens();
  }

  /** GET /sdui/screens/:screenId - Returns an SDUIScreen for the given screen ID. */
  @Get('screens/:screenId')
  async getScreen(@Param('screenId') screenId: string, @Req() req: AuthenticatedRequest) {
    const userId = req.user.id;
    const screen = await this.sduiService.getScreen(screenId, userId);

    if (!screen) {
      throw new NotFoundException(`Screen "${screenId}" not found`);
    }

    return screen;
  }
}
