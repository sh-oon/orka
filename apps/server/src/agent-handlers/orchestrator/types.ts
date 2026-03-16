export type OutputFormat = 'presentation' | 'document' | 'spreadsheet' | null;

export interface RouteDecision {
  agentId: string | null;
  agentName: string;
  reason: string;
  confidence: number;
  outputFormat: OutputFormat;
}

export interface DelegationResult {
  success: boolean;
  messages: Array<{ role: string; parts: unknown[] }>;
  artifacts: Array<unknown>;
}
