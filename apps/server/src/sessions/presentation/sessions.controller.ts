import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../../auth/domain/auth.types';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { SessionsService } from '../application/sessions.service';
import { DeleteSessionsDto } from './dto/delete-sessions.dto';
import { UpdateSessionDto } from './dto/update-session.dto';

@ApiTags('Sessions')
@ApiBearerAuth('jwt')
@Controller('sessions')
@UseGuards(JwtAuthGuard)
export class SessionsController {
  constructor(private sessionsService: SessionsService) {}

  @Get()
  @ApiOperation({ summary: 'List sessions for the current user (cursor-based pagination)' })
  @ApiQuery({ name: 'limit', required: false, example: 20 })
  @ApiQuery({ name: 'cursor', required: false })
  @ApiResponse({ status: 200, description: 'Paginated list of sessions' })
  async findSessions(
    @Req() req: AuthenticatedRequest,
    @Query('limit') limit?: string,
    @Query('cursor') cursor?: string
  ) {
    return this.sessionsService.findByUser(
      req.user.id,
      limit ? parseInt(limit, 10) : 20,
      cursor ?? undefined
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a session by ID with its tasks' })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({ status: 200, description: 'Session with tasks' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async findOne(@Param('id') id: string) {
    return this.sessionsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update session title' })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({ status: 200, description: 'Session updated' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async updateTitle(@Param('id') id: string, @Body() dto: UpdateSessionDto) {
    return this.sessionsService.updateTitle(id, dto.title);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete a session (cascades to tasks)' })
  @ApiParam({ name: 'id', description: 'Session ID' })
  @ApiResponse({ status: 204, description: 'Session deleted' })
  @ApiResponse({ status: 404, description: 'Session not found' })
  async delete(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    await this.sessionsService.delete(id, req.user.id);
  }

  @Post('delete-batch')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete multiple sessions by IDs' })
  @ApiResponse({ status: 204, description: 'Selected sessions deleted' })
  async deleteBatch(@Body() dto: DeleteSessionsDto, @Req() req: AuthenticatedRequest) {
    await this.sessionsService.deleteBatch(dto.ids, req.user.id);
  }

  @Delete()
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete all sessions for the current user' })
  @ApiResponse({ status: 204, description: 'All sessions deleted' })
  async deleteAll(@Req() req: AuthenticatedRequest) {
    await this.sessionsService.deleteAllByUser(req.user.id);
  }
}
