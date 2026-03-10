import type {
  AgentCard,
  JSONRPCRequest,
  JSONRPCResponse,
  SSEEvent,
  Task,
  TaskIdParams,
  TaskQueryParams,
  TaskSendParams,
} from '@orka/types';

/**
 * A parsed SSE event from a fetch-based stream, containing the event type
 * and the deserialized event data.
 */
export interface ParsedSSEEvent {
  /** The SSE event type (e.g., "task:status", "task:artifact"). */
  type: string;
  /** The parsed event data payload. */
  data: SSEEvent;
}

/** Default request timeout in milliseconds (30 seconds). */
const DEFAULT_TIMEOUT_MS = 30_000;

/**
 * Configuration options for the A2A client.
 */
export interface A2AClientConfig {
  /** The base URL of the A2A server. */
  baseUrl: string;
  /** The unique identifier of the agent to communicate with. */
  agentId: string;
  /** The API key used for authenticating requests. */
  apiKey: string;
  /** Request timeout in milliseconds. Defaults to 30000 (30s). */
  timeout?: number;
}

/**
 * Client for communicating with A2A protocol servers.
 *
 * Provides methods for agent discovery, sending messages, querying tasks,
 * cancelling tasks, and streaming task updates via SSE.
 */
export class A2AClient {
  private config: A2AClientConfig;
  private requestId = 0;

  constructor(config: A2AClientConfig) {
    this.config = config;
  }

  /**
   * Discover the agent's capabilities by fetching its Agent Card.
   *
   * Performs an HTTP GET to the agent's well-known discovery endpoint
   * and returns the parsed {@link AgentCard}.
   *
   * @returns The agent's public metadata document.
   * @throws Error if the discovery request fails.
   */
  async discover(): Promise<AgentCard> {
    const res = await fetch(
      `${this.config.baseUrl}/agents/${this.config.agentId}/.well-known/agent.json`,
      { signal: AbortSignal.timeout(this.timeoutMs) }
    );
    if (!res.ok) throw new Error(`Discovery failed: ${res.status}`);
    return res.json();
  }

  /**
   * Send a message to the agent, creating or continuing a task.
   *
   * Issues a `message/send` JSON-RPC call and returns the resulting task.
   *
   * @param params - The message send parameters including task ID, message content, and options.
   * @returns The task object reflecting the updated state after the message is processed.
   * @throws Error if the JSON-RPC response contains an error or the HTTP request fails.
   */
  async sendMessage(params: TaskSendParams): Promise<Task> {
    const response = await this.rpc('message/send', params);
    if (response.error) throw new Error(response.error.message);
    return response.result as Task;
  }

  /**
   * Retrieve the current state of a task.
   *
   * Issues a `tasks/get` JSON-RPC call and returns the task.
   *
   * @param params - The query parameters including the task ID and optional history length.
   * @returns The task object with its current status, history, and artifacts.
   * @throws Error if the JSON-RPC response contains an error or the HTTP request fails.
   */
  async getTask(params: TaskQueryParams): Promise<Task> {
    const response = await this.rpc('tasks/get', params);
    if (response.error) throw new Error(response.error.message);
    return response.result as Task;
  }

  /**
   * Cancel a running task.
   *
   * Issues a `tasks/cancel` JSON-RPC call and returns the updated task.
   *
   * @param params - The parameters identifying the task to cancel.
   * @returns The task object reflecting its canceled state.
   * @throws Error if the JSON-RPC response contains an error or the HTTP request fails.
   */
  async cancelTask(params: TaskIdParams): Promise<Task> {
    const response = await this.rpc('tasks/cancel', params);
    if (response.error) throw new Error(response.error.message);
    return response.result as Task;
  }

  /**
   * Subscribe to real-time task updates using the browser's native EventSource API.
   *
   * Listens for `task:status` and `task:artifact` SSE events and invokes the
   * provided callback for each parsed event. Returns a cleanup function that
   * closes the EventSource connection when called.
   *
   * Note: EventSource does not support custom headers natively.
   * For API key authentication, use {@link streamMessageWithFetch} instead.
   *
   * @param taskId - The ID of the task to stream updates for.
   * @param onEvent - Callback invoked with each parsed SSE event.
   * @param onError - Optional callback invoked when an error occurs.
   * @returns A cleanup function that closes the SSE connection.
   */
  streamTask(
    taskId: string,
    onEvent: (event: SSEEvent) => void,
    onError?: (error: Error) => void
  ): () => void {
    const url = `${this.config.baseUrl}/a2a/${this.config.agentId}/stream/${taskId}`;
    const eventSource = new EventSource(url);
    // Note: EventSource doesn't support custom headers natively
    // For API key auth, you'd need a polyfill or use fetch-based SSE

    const handleStatusUpdate = (e: MessageEvent) => {
      try {
        onEvent(JSON.parse(e.data));
      } catch (err) {
        onError?.(err as Error);
      }
    };
    const handleArtifactUpdate = (e: MessageEvent) => {
      try {
        onEvent(JSON.parse(e.data));
      } catch (err) {
        onError?.(err as Error);
      }
    };
    const handleClose = () => {
      eventSource.close();
    };
    const handleError = (_e: Event) => {
      onError?.(new Error('SSE connection error'));
    };

    eventSource.addEventListener('task:status', handleStatusUpdate);
    eventSource.addEventListener('task:artifact', handleArtifactUpdate);
    eventSource.addEventListener('close', handleClose);
    eventSource.addEventListener('error', handleError);

    return () => eventSource.close();
  }

  /**
   * Subscribe to real-time task updates using the Fetch API with streaming.
   *
   * Unlike {@link streamTask}, this method supports custom headers (including
   * the `Authorization` header for API key authentication) by using
   * `fetch` with a readable stream instead of the native EventSource API.
   *
   * Parses the SSE text stream and invokes the callback for each event
   * containing both a type and data field. Returns a cleanup function that
   * aborts the fetch request and stops reading.
   *
   * @param taskId - The ID of the task to stream updates for.
   * @param onEvent - Callback invoked with each parsed event containing a type and data field.
   * @param onError - Optional callback invoked when an error occurs.
   * @returns A cleanup function that aborts the connection and stops streaming.
   */
  async streamMessageWithFetch(
    taskId: string,
    onEvent: (event: ParsedSSEEvent) => void,
    onError?: (error: Error) => void
  ): Promise<() => void> {
    const url = `${this.config.baseUrl}/a2a/${this.config.agentId}/stream/${taskId}`;
    let aborted = false;
    const controller = new AbortController();

    // Apply timeout to the initial connection only; once streaming starts
    // the connection stays open until the server closes it or the client aborts.
    const timeoutId = setTimeout(() => {
      if (!aborted) controller.abort();
    }, this.timeoutMs);

    try {
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${this.config.apiKey}`,
          Accept: 'text/event-stream',
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!res.ok || !res.body) {
        throw new Error(`Stream failed: ${res.status}`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      const read = async () => {
        while (!aborted) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() ?? '';

          let eventType = '';
          for (const line of lines) {
            if (line.startsWith('event: ')) {
              eventType = line.slice(7).trim();
            } else if (line.startsWith('data: ')) {
              const data = line.slice(6).trim();
              if (eventType && data) {
                try {
                  onEvent({ type: eventType, data: JSON.parse(data) });
                } catch (err) {
                  onError?.(err as Error);
                }
              }
              eventType = '';
            }
          }
        }
      };

      read().catch((err) => {
        if (!aborted) onError?.(err as Error);
      });
    } catch (err) {
      clearTimeout(timeoutId);
      onError?.(err as Error);
    }

    return () => {
      aborted = true;
      controller.abort();
    };
  }

  /** Resolved timeout value in milliseconds. */
  private get timeoutMs(): number {
    return this.config.timeout ?? DEFAULT_TIMEOUT_MS;
  }

  /**
   * Send a JSON-RPC 2.0 request to the agent's A2A endpoint.
   *
   * Automatically increments the request ID, sets the `Authorization` header,
   * and returns the parsed JSON-RPC response.
   *
   * @param method - The JSON-RPC method name (e.g., "message/send", "tasks/get").
   * @param params - The parameters to pass with the method call.
   * @returns The parsed JSON-RPC response.
   * @throws Error if the HTTP request itself fails (non-2xx status).
   */
  private async rpc(method: string, params: unknown): Promise<JSONRPCResponse> {
    const request: JSONRPCRequest = {
      jsonrpc: '2.0',
      id: ++this.requestId,
      method,
      params,
    };

    const res = await fetch(`${this.config.baseUrl}/a2a/${this.config.agentId}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.config.apiKey}`,
      },
      body: JSON.stringify(request),
      signal: AbortSignal.timeout(this.timeoutMs),
    });

    if (!res.ok) {
      throw new Error(`HTTP error: ${res.status}`);
    }

    return res.json();
  }
}
