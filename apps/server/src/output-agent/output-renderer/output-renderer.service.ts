import { Injectable, Logger } from '@nestjs/common';
import type { CompositeContent, FileContent, HandlerResult, RenderTarget } from '../types';
import { HtmlSanitizerService } from './html-sanitizer.service';

/**
 * OutputRendererService는 LLM 기반 리치 렌더링을 담당한다.
 * Phase 2에서 각 RichRenderer (presentation, styled-document, chart 등)를 구현한다.
 * Phase 1에서는 인터페이스만 정의하고, renderAs 요청 시 폴백 처리한다.
 */
@Injectable()
export class OutputRendererService {
  private readonly logger = new Logger(OutputRendererService.name);

  constructor(private readonly sanitizer: HtmlSanitizerService) {}

  async render(result: HandlerResult): Promise<HandlerResult> {
    const target = result.renderAs as RenderTarget;
    this.logger.warn(
      `Rich renderer for "${target.type}" is not yet implemented. Falling back to default output.`
    );

    // Phase 1 폴백: renderAs를 제거하고 기본 파이프라인으로 처리
    const { renderAs: _, ...fallback } = result;
    return fallback;
  }

  sanitizeHtmlInResult(result: HandlerResult): HandlerResult {
    if (result.content.type === 'file') {
      const content = result.content as FileContent;
      if (content.mimeType === 'text/html') {
        return {
          ...result,
          content: {
            ...content,
            data: this.sanitizeBase64Html(content.data),
          },
        };
      }
    }

    if (result.content.type === 'composite') {
      const content = result.content as CompositeContent;
      return {
        ...result,
        content: {
          ...content,
          items: content.items.map((item) => {
            if (item.type === 'file' && item.mimeType === 'text/html') {
              return { ...item, data: this.sanitizeBase64Html(item.data) };
            }
            return item;
          }),
        },
      };
    }

    return result;
  }

  private sanitizeBase64Html(base64: string): string {
    const raw = Buffer.from(base64, 'base64').toString('utf-8');
    const safe = this.sanitizer.sanitize(raw);
    return Buffer.from(safe, 'utf-8').toString('base64');
  }
}
