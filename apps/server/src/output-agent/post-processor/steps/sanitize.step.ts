import { Injectable } from '@nestjs/common';
import type { HandlerResult, TextContent } from '../../types';
import type { PostProcessStep } from './step.interface';

const SENSITIVE_PATTERNS = [
  /(?:sk-|api[_-]?key[=:]\s*)[a-zA-Z0-9_-]{20,}/gi,
  /(?:password|secret|token)[=:]\s*\S+/gi,
  /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
];

@Injectable()
export class SanitizeStep implements PostProcessStep {
  readonly name = 'sanitize';
  readonly order = 20;

  async run(result: HandlerResult): Promise<HandlerResult> {
    if (result.content.type !== 'text') return result;

    const content = result.content as TextContent;
    let text = content.text;

    for (const pattern of SENSITIVE_PATTERNS) {
      text = text.replace(pattern, '[REDACTED]');
    }

    return {
      ...result,
      content: { ...content, text },
    };
  }
}
