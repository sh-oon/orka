import { Injectable } from '@nestjs/common';
import type { HandlerResult, TextContent } from '../../types';
import type { PostProcessStep } from './step.interface';

@Injectable()
export class FormatStep implements PostProcessStep {
  readonly name = 'format';
  readonly order = 10;

  async run(result: HandlerResult): Promise<HandlerResult> {
    if (result.content.type !== 'text') return result;

    const content = result.content as TextContent;
    const cleaned = content.text.replace(/\n{3,}/g, '\n\n').trim();

    return {
      ...result,
      content: { ...content, text: cleaned },
    };
  }
}
