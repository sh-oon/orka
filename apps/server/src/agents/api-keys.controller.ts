import { Controller, Get, Post, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiKeysService } from './api-keys.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsString, MinLength } from 'class-validator';
import { Request } from 'express';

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
  create(@Req() req: Request, @Body() dto: CreateApiKeyDto) {
    return this.apiKeysService.create((req.user as any).id, dto.name);
  }

  @Get()
  findAll(@Req() req: Request) {
    return this.apiKeysService.findAllByUser((req.user as any).id);
  }

  @Delete(':id')
  revoke(@Param('id') id: string, @Req() req: Request) {
    return this.apiKeysService.revoke(id, (req.user as any).id);
  }
}
