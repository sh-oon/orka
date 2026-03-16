import { Module } from '@nestjs/common';
import { DocumentConverter } from './converters/document.converter';
import { PresentationConverter } from './converters/presentation.converter';
import { SpreadsheetConverter } from './converters/spreadsheet.converter';
import { ExportController } from './export.controller';
import { ExportService } from './export.service';

@Module({
  controllers: [ExportController],
  providers: [ExportService, PresentationConverter, DocumentConverter, SpreadsheetConverter],
  exports: [ExportService],
})
export class ExportModule {}
