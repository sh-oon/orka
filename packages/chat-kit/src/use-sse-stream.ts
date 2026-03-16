import { useCallback, useRef } from 'react';
import { parseSSEChunk } from './sse-parser';
import type { SSEStreamOptions } from './types';

export interface UseSSEStreamReturn {
  startStream: (options: SSEStreamOptions) => Promise<void>;
  abort: () => void;
}

export function useSSEStream(): UseSSEStreamReturn {
  const abortRef = useRef<AbortController | null>(null);

  const abort = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
  }, []);

  const startStream = useCallback(async (options: SSEStreamOptions) => {
    const controller = new AbortController();
    abortRef.current = controller;

    const signal = options.signal
      ? anySignal([options.signal, controller.signal])
      : controller.signal;

    try {
      const res = await fetch(options.url, {
        method: options.method ?? 'POST',
        headers: options.headers,
        body: options.body,
        credentials: options.credentials ?? 'include',
        signal,
      });

      if (!res.ok || !res.body) {
        const errorBody = await res.json().catch(() => ({}));
        const message = (errorBody as { message?: string }).message ?? `HTTP ${res.status}`;
        throw new Error(message);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const { events, remaining } = parseSSEChunk(buffer);
        buffer = remaining;

        for (const evt of events) {
          options.onEvent(evt);
        }
      }

      options.onComplete?.();
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      options.onError?.(err instanceof Error ? err : new Error(String(err)));
    } finally {
      abortRef.current = null;
    }
  }, []);

  return { startStream, abort };
}

function anySignal(signals: AbortSignal[]): AbortSignal {
  const controller = new AbortController();
  for (const signal of signals) {
    if (signal.aborted) {
      controller.abort(signal.reason);
      return controller.signal;
    }
    signal.addEventListener('abort', () => controller.abort(signal.reason), {
      once: true,
    });
  }
  return controller.signal;
}
