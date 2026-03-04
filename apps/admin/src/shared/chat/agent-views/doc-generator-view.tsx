import type { Message } from '@a2a/types';

/**
 * Additional filter for doc-generator messages.
 * Status messages are already handled by ThinkingBlock in MessageList,
 * so this filter can be used for any additional doc-generator-specific filtering.
 */
export function filterDocGeneratorMessages(_message: Message): boolean {
  return true;
}
