import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import type { EditableDocument, EditablePresentation, EditableSpreadsheet } from '@orka/types';
import { DocumentConverter } from './converters/document.converter';
import { PresentationConverter } from './converters/presentation.converter';
import { SpreadsheetConverter } from './converters/spreadsheet.converter';

export type ExportFormat = 'pptx' | 'docx' | 'xlsx';

interface ExportResult {
  buffer: Buffer;
  mimeType: string;
  extension: string;
}

const MIME_MAP: Record<ExportFormat, { mimeType: string; extension: string }> = {
  pptx: {
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    extension: '.pptx',
  },
  docx: {
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extension: '.docx',
  },
  xlsx: {
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    extension: '.xlsx',
  },
};

@Injectable()
export class ExportService {
  private readonly logger = new Logger(ExportService.name);

  constructor(
    private readonly presentationConverter: PresentationConverter,
    private readonly documentConverter: DocumentConverter,
    private readonly spreadsheetConverter: SpreadsheetConverter
  ) {}

  async export(format: ExportFormat, data: Record<string, unknown>): Promise<ExportResult> {
    const meta = MIME_MAP[format];
    if (!meta) {
      throw new BadRequestException(`Unsupported export format: ${format}`);
    }

    this.logger.log(`Exporting as ${format}`);

    const buffer = await this.convertToBuffer(format, data);

    return {
      buffer,
      mimeType: meta.mimeType,
      extension: meta.extension,
    };
  }

  private async convertToBuffer(
    format: ExportFormat,
    data: Record<string, unknown>
  ): Promise<Buffer> {
    switch (format) {
      case 'pptx':
        return this.presentationConverter.convert(data as unknown as EditablePresentation);
      case 'docx':
        return this.documentConverter.convert(data as unknown as EditableDocument);
      case 'xlsx':
        return this.spreadsheetConverter.convert(data as unknown as EditableSpreadsheet);
    }
  }
}
