import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { IsString, MinLength } from 'class-validator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import type { AuthenticatedRequest } from '../auth/types';
import type { ApiKeysService } from './api-keys.service';

class CreateApiKeyDto {
  @IsString()
  @MinLength(1)
  name: string;
}

@Controller('api-keys')
@UseGuards(JwtAuthGuard)
export class ApiKeysController {
  constructor(private apiKeysService: ApiKeysService) {}

  @Post()
  create(@Req() req: AuthenticatedRequest, @Body() dto: CreateApiKeyDto) {
    return this.apiKeysService.create(req.user.id, dto.name);
  }

  @Get()
  findAll(@Req() req: AuthenticatedRequest) {
    return this.apiKeysService.findAllByUser(req.user.id);
  }

  @Delete(':id')
  revoke(@Param('id') id: string, @Req() req: AuthenticatedRequest) {
    return this.apiKeysService.revoke(id, req.user.id);
  }
}
