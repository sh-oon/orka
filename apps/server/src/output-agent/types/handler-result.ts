import type { OutputContent, OutputType, RenderHint, RenderTarget } from '@orka/types';

// ── Server-only Types ──

export interface OutputMetadata {
  duration?: number;
  tokenUsage?: { input: number; output: number };
  qualityScore?: number;
  tags?: string[];
  renderHint?: RenderHint;
  slideHints?: Record<string, unknown>;
  sectionIds?: string[];
}

export interface HandlerResult {
  type: OutputType;
  content: OutputContent;
  metadata?: OutputMetadata;
  renderAs?: RenderTarget;
}
