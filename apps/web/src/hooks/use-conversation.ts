import { useCallback, useEffect, useRef, useState } from 'react';
import type { Artifact, Message, Part, Task, TaskState } from '@a2a/types';
import { useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import { taskKeys } from '@/queries';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const ACTIVE_STATES: TaskState[] = ['submitted', 'working', 'input-required'];

/** Prisma enum(WORKING, INPUT_REQUIRED) → A2A protocol format(working, input-required) */
function normalizeState(raw: string): TaskState {
  return raw.toLowerCase().replace('_', '-') as TaskState;
}

function createErrorMessage(text: string): Message {
  return {
    role: 'agent',
    parts: [{ type: 'text', text }],
    metadata: { type: 'error' },
  };
}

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
// Delegation helpers
// ---------------------------------------------------------------------------

export interface DelegationInfo {
  agentName: string;
  confidence: number;
}

export function parseDelegationInfo(text: string): DelegationInfo | null {
  const match = text.match(/^(.+?)\s+에이전트에게 위임합니다\.\s*\(신뢰도:\s*(\d+)%\)$/);
  if (!match) return null;
  return { agentName: match[1], confidence: parseInt(match[2], 10) };
}

export function isDelegationMessage(message: Message): DelegationInfo | null {
  if (message.role !== 'agent') return null;
  const textPart = message.parts.find((p) => p.type === 'text');
  if (!textPart || textPart.type !== 'text') return null;
  return parseDelegationInfo(textPart.text);
}

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export interface ConversationState {
  messages: Message[];
  artifacts: Artifact[];
  taskId: string | null;
  taskState: TaskState | null;
  isSending: boolean;
  input: string;
  file: File | null;
  activeAgent: string | null;
  isActive: boolean;
}

export interface ConversationActions {
  setInput: (value: string) => void;
  setFile: (file: File | null) => void;
  handleSend: (text?: string) => Promise<void>;
  handleNewConversation: () => void;
  handleSelectTask: (taskId: string) => Promise<void>;
}

export function useConversation(
  agentId: string | undefined
): ConversationState & ConversationActions {
  const queryClient = useQueryClient();

  const [messages, setMessages] = useState<Message[]>([]);
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [taskState, setTaskState] = useState<TaskState | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [input, setInput] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [activeAgent, setActiveAgent] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const handleSSEEvent = useCallback(
    (event: SSEEvent) => {
      try {
        const data = JSON.parse(event.data);

        switch (event.event) {
          case 'task:init':
            setTaskId(data.id);
            setTaskState('working');
            break;

          case 'task:message':
            if (data.role === 'agent') {
              const textPart = (data.parts as Part[]).find((p) => p.type === 'text');
              const isError =
                textPart?.type === 'text' && textPart.text.startsWith('오류가 발생했습니다:');

              const msg: Message = {
                role: data.role,
                parts: data.parts as Part[],
                metadata: isError ? { type: 'error' } : data.metadata,
              };

              const delegation = isDelegationMessage(msg);
              if (delegation) {
                setActiveAgent(delegation.agentName);
              }

              setMessages((prev) => [...prev, msg]);
            }
            break;

          case 'task:status': {
            const rawState = data.status?.state as string | undefined;
            const state = rawState ? normalizeState(rawState) : undefined;
            if (state) setTaskState(state);
            if (state === 'failed') {
              setMessages((prev) => {
                const hasError = prev.some((m) => {
                  const meta = m.metadata as Record<string, unknown> | undefined;
                  return meta?.type === 'error';
                });
                if (hasError) return prev;
                const errDetail =
                  (data.status?.message as Record<string, unknown>)?.error ?? data.status?.message;
                const errText =
                  typeof errDetail === 'string' ? errDetail : '알 수 없는 오류가 발생했습니다.';
                return [...prev, createErrorMessage(errText)];
              });
            }
            if (data.final) {
              setIsSending(false);
              setActiveAgent(null);
              queryClient.invalidateQueries({ queryKey: ['tasks'] });
            }
            break;
          }

          case 'task:artifact': {
            const artifact = data.artifact as Artifact;
            setArtifacts((prev) => {
              const idx = prev.findIndex((a) => a.index === artifact.index);
              if (idx >= 0) return prev.map((a, i) => (i === idx ? artifact : a));
              return [...prev, artifact];
            });
            break;
          }

          case 'done':
            setIsSending(false);
            setActiveAgent(null);
            break;
        }
      } catch {
        // ignore parse errors
      }
    },
    [queryClient]
  );

  const handleSend = useCallback(
    async (text?: string) => {
      const msg = (text ?? input).trim();
      if (!msg && !file) return;
      if (isSending) return;

      const userParts: Part[] = [];
      if (msg) userParts.push({ type: 'text', text: msg });
      if (file) userParts.push({ type: 'file', file: { name: file.name, mimeType: file.type } });
      setMessages((prev) => [...prev, { role: 'user', parts: userParts }]);
      const currentFile = file;
      setInput('');
      setFile(null);
      setIsSending(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        let fetchBody: BodyInit;
        const headers: Record<string, string> = {};

        if (currentFile) {
          const formData = new FormData();
          formData.append('message', msg);
          formData.append('file', currentFile);
          if (taskId) formData.append('taskId', taskId);
          fetchBody = formData;
        } else {
          headers['Content-Type'] = 'application/json';
          fetchBody = JSON.stringify({ message: msg, taskId: taskId ?? undefined });
        }

        const res = await fetch(`${API_URL}/conversations/${agentId}`, {
          method: 'POST',
          headers,
          credentials: 'include',
          body: fetchBody,
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          let errorText = `요청에 실패했습니다. (HTTP ${res.status})`;
          try {
            const body = await res.json();
            if (body.message) errorText = body.message;
          } catch {
            // no JSON body
          }
          setMessages((prev) => [...prev, createErrorMessage(errorText)]);
          setTaskState('failed');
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
        const errorText = err instanceof Error ? err.message : '네트워크 오류가 발생했습니다.';
        setMessages((prev) => [...prev, createErrorMessage(errorText)]);
        setTaskState('failed');
      } finally {
        setIsSending(false);
        abortRef.current = null;
      }
    },
    [input, file, isSending, agentId, taskId, handleSSEEvent]
  );

  const handleNewConversation = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setArtifacts([]);
    setTaskId(null);
    setTaskState(null);
    setActiveAgent(null);
    setIsSending(false);
    setInput('');
    setFile(null);
    queryClient.invalidateQueries({ queryKey: taskKeys.byAgent(agentId ?? '') });
  }, [agentId, queryClient]);

  const handleSelectTask = useCallback(
    async (selectedTaskId: string) => {
      if (selectedTaskId === taskId) return;

      abortRef.current?.abort();
      abortRef.current = null;
      setIsSending(false);
      setActiveAgent(null);

      try {
        const task = await apiClient.get(`/api/tasks/${selectedTaskId}`).json<Task>();
        setTaskId(task.id);
        setTaskState(task.status.state);
        setMessages(task.history ?? []);
        setArtifacts(task.artifacts ?? []);
      } catch {
        // ignore fetch errors
      }
    },
    [taskId]
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const isActive = taskState ? ACTIVE_STATES.includes(taskState) : false;

  return {
    messages,
    artifacts,
    taskId,
    taskState,
    isSending,
    input,
    file,
    activeAgent,
    isActive,
    setInput,
    setFile,
    handleSend,
    handleNewConversation,
    handleSelectTask,
  };
}
