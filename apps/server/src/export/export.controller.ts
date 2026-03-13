import { Body, Controller, Post, Res, UseGuards } from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/presentation/guards/jwt-auth.guard';
import { ExportRequestDto } from './dto/export-request.dto';
import type { ExportFormat } from './export.service';
import { ExportService } from './export.service';

@Controller('export')
@UseGuards(JwtAuthGuard)
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Post()
  async exportFile(@Body() dto: ExportRequestDto, @Res() res: Response) {
    const result = await this.exportService.export(dto.format as ExportFormat, dto.data);

    const safeFilename = encodeURIComponent(dto.filename + result.extension);

    res.set({
      'Content-Type': result.mimeType,
      'Content-Disposition': `attachment; filename*=UTF-8''${safeFilename}`,
      'Content-Length': result.buffer.length,
    });

    res.end(result.buffer);
  }
}
