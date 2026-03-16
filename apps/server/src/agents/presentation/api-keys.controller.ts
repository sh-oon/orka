import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { IsString, MinLength } from 'class-validator';
import type { AuthenticatedRequest } from '../../auth/domain/auth.types';
import { JwtAuthGuard } from '../../auth/presentation/guards/jwt-auth.guard';
import { ApiKeyService } from '../application/api-key.service';

class CreateApiKeyDto {
  @IsString()
  @MinLength(1)
  name: string;
}

@ApiTags('API Keys')
@ApiBearerAuth('jwt')
@Controller('api-keys')
@UseGuards(JwtAuthGuard)
export class ApiKeysController {
  constructor(private apiKeyService: ApiKeyService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new API key' })
  @ApiResponse({ status: 201, description: 'API key created (raw key returned only once)' })
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateApiKeyDto) {
    return this.apiKeyService.create(req.user.id, dto.name);
  }

  @Get()
  @ApiOperation({ summary: 'List all API keys for current user' })
  @ApiResponse({ status: 200, description: 'List of API keys' })
  findAll(@Req() req: AuthenticatedRequest) {
    return this.apiKeyService.findAllByUser(req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Revoke an API key' })
  @ApiParam({ name: 'id', description: 'API key ID' })
  @ApiResponse({ status: 200, description: 'API key revoked' })
  @ApiResponse({ status: 404, description: 'API key not found' })
  revoke(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.apiKeyService.revoke(id, req.user.id);
  }
}
