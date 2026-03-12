import { Inject, Injectable, Logger } from '@nestjs/common';
import type { RenderTarget } from '@orka/types';
import type { CompositeContent, FileContent, HandlerResult } from '../types';
import { HtmlSanitizerService } from './html-sanitizer.service';
import type { OutputRenderer } from './renderer.interface';
import { OUTPUT_RENDERERS } from './renderer.interface';

@Injectable()
export class OutputRendererService {
  private readonly logger = new Logger(OutputRendererService.name);
  private readonly rendererMap: Map<RenderTarget['type'], OutputRenderer>;

  constructor(
    private readonly sanitizer: HtmlSanitizerService,
    @Inject(OUTPUT_RENDERERS)
    renderers: OutputRenderer[]
  ) {
    this.rendererMap = new Map(renderers.map((r) => [r.targetType, r]));
    this.logger.log(`Registered renderers: [${[...this.rendererMap.keys()].join(', ')}]`);
  }

  async render(result: HandlerResult): Promise<HandlerResult> {
    const target = result.renderAs as RenderTarget;
    const renderer = this.rendererMap.get(target.type);

    if (!renderer) {
      this.logger.warn(`No renderer for "${target.type}". Falling back to default output.`);
      const { renderAs: _, ...fallback } = result;
      return fallback;
    }

    this.logger.log(`Rendering with "${target.type}" renderer`);
    return renderer.render(result);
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
