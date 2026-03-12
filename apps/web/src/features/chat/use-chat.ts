import { useCallback, useEffect, useRef, useState } from 'react';
import type { Artifact, Message, Part, Task, TaskStatus } from '@orka/types';
import { useQueryClient } from '@tanstack/react-query';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { API_URL, apiClient } from '@/lib/api-client';
import { taskKeys, usageKeys, useAgents } from '@/queries';
import type { ChatMessage } from '@/types/chat';

// ---------------------------------------------------------------------------
// SSE parser
// ---------------------------------------------------------------------------

interface SSEEvent {
  event: string;
  data: string;
}

function parseSSEChunk(buffer: string): { events: SSEEvent[]; remaining: string } {
  const events: SSEEvent[] = [];
  const blocks = buffer.split('\n\n');
  const remaining = blocks.pop() ?? '';

  for (const block of blocks) {
    if (!block.trim()) continue;
    let event = 'message';
    let data = '';
    for (const line of block.split('\n')) {
      if (line.startsWith('event: ')) event = line.slice(7);
      else if (line.startsWith('data: ')) data = line.slice(6);
    }
    if (data) events.push({ event, data });
  }

  return { events, remaining };
}

// ---------------------------------------------------------------------------
// History → ChatMessage conversion
// ---------------------------------------------------------------------------

function historyToChatMessages(history: Message[]): ChatMessage[] {
  return history
    .filter((msg) => {
      const meta = msg.metadata as Record<string, unknown> | undefined;
      return meta?.type !== 'status';
    })
    .map((msg, i) => {
      const textPart = msg.parts.find((p) => p.type === 'text');
      const text = textPart?.type === 'text' ? textPart.text : '';
      return {
        id: `history-${i}`,
        role: msg.role === 'user' ? ('user' as const) : ('agent' as const),
        text,
        timestamp: new Date().toISOString(),
      };
    })
    .filter((msg) => msg.text);
}

// ---------------------------------------------------------------------------
// useChat hook
// ---------------------------------------------------------------------------

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'agent',
  text: '안녕하세요! 무엇을 도와드릴까요? 원하는 작업을 자유롭게 말씀해주세요.',
  timestamp: new Date().toISOString(),
};

interface UseChatOptions {
  resumeTaskId?: string;
}

export function useChat({ resumeTaskId }: UseChatOptions = {}) {
  const queryClient = useQueryClient();
  const { data: agents } = useAgents();
  const { requireAuth } = useRequireAuth();

  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(!!resumeTaskId);

  const abortRef = useRef<AbortController | null>(null);
  const isSendingRef = useRef(false);
  const taskIdRef = useRef<string | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const historyLoadedRef = useRef(false);

  useEffect(() => {
    isSendingRef.current = isSending;
  }, [isSending]);

  useEffect(() => {
    taskIdRef.current = taskId;
  }, [taskId]);

  useEffect(() => {
    sessionIdRef.current = sessionId;
  }, [sessionId]);

  const orchestrator = agents?.find((a) => a.skills.some((s) => s.tags.includes('orchestrator')));
  const agentId = orchestrator?.id;

  // Load existing task history
  useEffect(() => {
    if (!resumeTaskId || historyLoadedRef.current) return;
    historyLoadedRef.current = true;

    (async () => {
      try {
        const task = await apiClient.get(`tasks/${resumeTaskId}`).json<Task>();
        const chatMessages = historyToChatMessages(task.history ?? []);

        const artifactMessages: ChatMessage[] = (task.artifacts ?? []).map((a) => ({
          id: `artifact-${a.index}`,
          role: 'agent' as const,
          text: a.name ?? '산출물이 준비되었습니다',
          timestamp: new Date().toISOString(),
          artifact: a,
        }));

        const allMessages = [...chatMessages, ...artifactMessages];
        if (allMessages.length > 0) {
          setMessages(allMessages);
        }
        setTaskId(resumeTaskId);
      } catch {
        // Task not found — start fresh
      } finally {
        setIsLoadingHistory(false);
      }
    })();
  }, [resumeTaskId]);

  const handleSSEEvent = useCallback(
    (event: SSEEvent) => {
      try {
        const data = JSON.parse(event.data);

        switch (event.event) {
          case 'task:init':
            setTaskId(data.id);
            if (data.sessionId) {
              setSessionId(data.sessionId as string);
            }
            queryClient.invalidateQueries({ queryKey: taskKeys.all });
            queryClient.invalidateQueries({ queryKey: taskKeys.sessions });
            break;

          case 'task:message':
            if (data.role === 'agent') {
              const textPart = (data.parts as Part[]).find((p) => p.type === 'text');
              if (textPart && textPart.type === 'text') {
                const meta = data.metadata as Record<string, unknown> | undefined;
                setMessages((prev) => [
                  ...prev,
                  {
                    id: `agent-${Date.now()}-${Math.random()}`,
                    role: 'agent',
                    text: textPart.text,
                    timestamp: new Date().toISOString(),
                    isStatus: meta?.type === 'status',
                    statusStep: meta?.step as string | undefined,
                    statusPhase: meta?.phase as 'start' | 'end' | undefined,
                  },
                ]);
              }
            }
            break;

          case 'task:artifact': {
            const artifact = data.artifact as Artifact | undefined;
            if (artifact) {
              setMessages((prev) => [
                ...prev,
                {
                  id: `artifact-${Date.now()}-${artifact.index}`,
                  role: 'agent',
                  text: artifact.name ?? '산출물이 준비되었습니다',
                  timestamp: new Date().toISOString(),
                  artifact,
                },
              ]);
            }
            break;
          }

          case 'task:status': {
            const status = data.status as TaskStatus | undefined;
            if (status?.state === 'failed') {
              const errorMsg = (status.message as unknown as Record<string, unknown>)?.error as
                | string
                | undefined;
              setMessages((prev) => [
                ...prev,
                {
                  id: `error-${Date.now()}`,
                  role: 'agent',
                  text: errorMsg ?? '작업 처리 중 오류가 발생했습니다.',
                  timestamp: new Date().toISOString(),
                  isError: true,
                },
              ]);
            }
            if (data.final) {
              setIsSending(false);
              queryClient.invalidateQueries({ queryKey: taskKeys.all });
              queryClient.invalidateQueries({ queryKey: taskKeys.sessions });
              queryClient.invalidateQueries({ queryKey: usageKeys.me });
            }
            break;
          }

          case 'done':
            setIsSending(false);
            queryClient.invalidateQueries({ queryKey: taskKeys.all });
            queryClient.invalidateQueries({ queryKey: taskKeys.sessions });
            queryClient.invalidateQueries({ queryKey: usageKeys.me });
            break;
        }
      } catch {
        // ignore
      }
    },
    [queryClient]
  );

  const handleSend = useCallback(
    async (text: string) => {
      if (!text.trim() || isSendingRef.current || !agentId) return;
      if (!requireAuth()) return;

      setMessages((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}`,
          role: 'user',
          text,
          timestamp: new Date().toISOString(),
        },
      ]);
      setIsSending(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(`${API_URL}/conversations/${agentId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            message: text,
            taskId: taskIdRef.current ?? undefined,
            sessionId: sessionIdRef.current ?? undefined,
          }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          const errorBody = await res.json().catch(() => ({}));
          const fallbackMessages: Record<number, string> = {
            400: '잘못된 요청입니다. 다시 시도해주세요.',
            401: '로그인이 필요합니다. 다시 로그인해주세요.',
            403: '사용 한도를 초과했습니다. 플랜을 업그레이드해주세요.',
            404: '에이전트를 찾을 수 없습니다.',
            429: '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
            500: '서버에 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
          };
          const errorMessage =
            (errorBody as { message?: string }).message ??
            fallbackMessages[res.status] ??
            '요청 처리 중 문제가 발생했습니다. 다시 시도해주세요.';
          setMessages((prev) => [
            ...prev,
            {
              id: `error-${Date.now()}`,
              role: 'agent',
              text: errorMessage,
              timestamp: new Date().toISOString(),
              isError: true,
            },
          ]);
          setIsSending(false);
          return;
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
            handleSSEEvent(evt);
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setMessages((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: 'agent',
            text: '죄송합니다. 요청 처리 중 오류가 발생했습니다.',
            timestamp: new Date().toISOString(),
            isError: true,
          },
        ]);
      } finally {
        setIsSending(false);
        abortRef.current = null;
      }
    },
    [agentId, handleSSEEvent, requireAuth]
  );

  const handleStop = useCallback(async () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsSending(false);

    const currentTaskId = taskIdRef.current;
    if (currentTaskId) {
      try {
        await apiClient.post(`tasks/${currentTaskId}/cancel`);
        queryClient.invalidateQueries({ queryKey: taskKeys.all });
        queryClient.invalidateQueries({ queryKey: taskKeys.sessions });
      } catch {
        // Task may already be in terminal state
      }
    }
  }, [queryClient]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  return {
    messages,
    taskId,
    sessionId,
    isSending,
    isLoadingHistory,
    agentId,
    handleSend,
    handleStop,
  };
}
