export interface RouteDecision {
  agentId: string | null;
  agentName: string;
  reason: string;
  confidence: number;
}

export interface DelegationResult {
  success: boolean;
  messages: Array<{ role: string; parts: unknown[] }>;
  artifacts: Array<unknown>;
}
