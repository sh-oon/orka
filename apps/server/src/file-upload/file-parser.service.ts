import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import mammoth from 'mammoth';
import { PDFParse } from 'pdf-parse';

const SUPPORTED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
] as const;

type SupportedMimeType = (typeof SUPPORTED_MIME_TYPES)[number];

@Injectable()
export class FileParserService {
  private readonly logger = new Logger(FileParserService.name);

  async parse(buffer: Buffer, mimeType: string): Promise<string> {
    if (!this.isSupported(mimeType)) {
      throw new BadRequestException(
        `Unsupported file type: ${mimeType}. Supported: PDF, DOCX, TXT`
      );
    }

    switch (mimeType as SupportedMimeType) {
      case 'application/pdf':
        return this.parsePdf(buffer);
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        return this.parseDocx(buffer);
      case 'text/plain':
        return buffer.toString('utf-8');
    }
  }

  private isSupported(mimeType: string): mimeType is SupportedMimeType {
    return (SUPPORTED_MIME_TYPES as readonly string[]).includes(mimeType);
  }

  private async parsePdf(buffer: Buffer): Promise<string> {
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    try {
      const result = await parser.getText();
      this.logger.log(`PDF parsed: ${result.total} pages, ${result.text.length} chars`);
      return result.text;
    } finally {
      await parser.destroy();
    }
  }

  private async parseDocx(buffer: Buffer): Promise<string> {
    const result = await mammoth.extractRawText({ buffer });
    this.logger.log(`DOCX parsed: ${result.value.length} chars`);
    return result.value;
  }
}
