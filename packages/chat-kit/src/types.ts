export interface SSEEvent {
  event: string;
  data: string;
}

export interface SSEParseResult {
  events: SSEEvent[];
  remaining: string;
}

export interface SSEStreamOptions {
  url: string;
  method?: 'GET' | 'POST';
  headers?: Record<string, string>;
  body?: BodyInit;
  credentials?: RequestCredentials;
  signal?: AbortSignal;
  onEvent: (event: SSEEvent) => void;
  onError?: (error: Error) => void;
  onComplete?: () => void;
}
