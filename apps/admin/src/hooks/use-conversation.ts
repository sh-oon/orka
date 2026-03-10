import { useCallback, useEffect, useReducer, useRef } from 'react';
import type { Artifact, Message, Part, Task, TaskState } from '@orka/types';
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
// State & Actions
// ---------------------------------------------------------------------------

interface ConversationReducerState {
  messages: Message[];
  artifacts: Artifact[];
  taskId: string | null;
  taskState: TaskState | null;
  isSending: boolean;
  input: string;
  file: File | null;
  activeAgent: string | null;
}

type ConversationAction =
  | { type: 'SET_INPUT'; payload: string }
  | { type: 'SET_FILE'; payload: File | null }
  | { type: 'SEND_START'; payload: { userParts: Part[] } }
  | { type: 'SEND_ERROR'; payload: string }
  | { type: 'SEND_COMPLETE' }
  | { type: 'NEW_CONVERSATION' }
  | { type: 'SELECT_TASK'; payload: Task }
  | { type: 'SELECT_TASK_PREPARE' }
  | { type: 'SSE_TASK_INIT'; payload: { id: string } }
  | { type: 'SSE_TASK_MESSAGE'; payload: Message }
  | { type: 'SSE_TASK_STATUS'; payload: { state?: TaskState; final?: boolean; errorText?: string } }
  | { type: 'SSE_TASK_ARTIFACT'; payload: Artifact }
  | { type: 'SSE_DONE' }
  | { type: 'SET_ACTIVE_AGENT'; payload: string | null }
  | { type: 'SET_TASK_STATE'; payload: TaskState };

const INITIAL_STATE: ConversationReducerState = {
  messages: [],
  artifacts: [],
  taskId: null,
  taskState: null,
  isSending: false,
  input: '',
  file: null,
  activeAgent: null,
};

function conversationReducer(
  state: ConversationReducerState,
  action: ConversationAction
): ConversationReducerState {
  switch (action.type) {
    case 'SET_INPUT':
      return { ...state, input: action.payload };

    case 'SET_FILE':
      return { ...state, file: action.payload };

    case 'SEND_START':
      return {
        ...state,
        messages: [...state.messages, { role: 'user', parts: action.payload.userParts }],
        input: '',
        file: null,
        isSending: true,
      };

    case 'SEND_ERROR':
      return {
        ...state,
        messages: [...state.messages, createErrorMessage(action.payload)],
        taskState: 'failed',
        isSending: false,
      };

    case 'SEND_COMPLETE':
      return { ...state, isSending: false };

    case 'NEW_CONVERSATION':
      return { ...INITIAL_STATE };

    case 'SELECT_TASK_PREPARE':
      return { ...state, isSending: false, activeAgent: null };

    case 'SELECT_TASK':
      return {
        ...state,
        taskId: action.payload.id,
        taskState: action.payload.status.state,
        messages: action.payload.history ?? [],
        artifacts: action.payload.artifacts ?? [],
        isSending: false,
        activeAgent: null,
      };

    case 'SSE_TASK_INIT':
      return { ...state, taskId: action.payload.id, taskState: 'working' };

    case 'SSE_TASK_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };

    case 'SSE_TASK_STATUS': {
      const next = { ...state };
      if (action.payload.state) next.taskState = action.payload.state;

      if (action.payload.state === 'failed') {
        const hasError = state.messages.some((m) => {
          const meta = m.metadata as Record<string, unknown> | undefined;
          return meta?.type === 'error';
        });
        if (!hasError && action.payload.errorText) {
          next.messages = [...state.messages, createErrorMessage(action.payload.errorText)];
        }
      }

      if (action.payload.final) {
        next.isSending = false;
        next.activeAgent = null;
      }
      return next;
    }

    case 'SSE_TASK_ARTIFACT': {
      const artifact = action.payload;
      const idx = state.artifacts.findIndex((a) => a.index === artifact.index);
      const artifacts =
        idx >= 0
          ? state.artifacts.map((a, i) => (i === idx ? artifact : a))
          : [...state.artifacts, artifact];
      return { ...state, artifacts };
    }

    case 'SSE_DONE':
      return { ...state, isSending: false, activeAgent: null };

    case 'SET_ACTIVE_AGENT':
      return { ...state, activeAgent: action.payload };

    case 'SET_TASK_STATE':
      return { ...state, taskState: action.payload };

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Public interface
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

// ---------------------------------------------------------------------------
// Hook
// ---------------------------------------------------------------------------

export function useConversation(
  agentId: string | undefined
): ConversationState & ConversationActions {
  const queryClient = useQueryClient();
  const [state, dispatch] = useReducer(conversationReducer, INITIAL_STATE);
  const abortRef = useRef<AbortController | null>(null);

  // Refs for values read inside handleSend to avoid re-creation on every keystroke
  const stateRef = useRef(state);
  stateRef.current = state;

  const handleSSEEvent = useCallback(
    (event: SSEEvent) => {
      try {
        const data = JSON.parse(event.data);

        switch (event.event) {
          case 'task:init':
            dispatch({ type: 'SSE_TASK_INIT', payload: { id: data.id } });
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
                dispatch({ type: 'SET_ACTIVE_AGENT', payload: delegation.agentName });
              }

              dispatch({ type: 'SSE_TASK_MESSAGE', payload: msg });
            }
            break;

          case 'task:status': {
            const rawState = data.status?.state as string | undefined;
            const normalized = rawState ? normalizeState(rawState) : undefined;
            const errDetail =
              (data.status?.message as Record<string, unknown>)?.error ?? data.status?.message;
            const errText =
              typeof errDetail === 'string' ? errDetail : '알 수 없는 오류가 발생했습니다.';

            dispatch({
              type: 'SSE_TASK_STATUS',
              payload: {
                state: normalized,
                final: data.final,
                errorText: errText,
              },
            });

            if (data.final) {
              queryClient.invalidateQueries({ queryKey: ['tasks'] });
            }
            break;
          }

          case 'task:artifact':
            dispatch({ type: 'SSE_TASK_ARTIFACT', payload: data.artifact as Artifact });
            break;

          case 'done':
            dispatch({ type: 'SSE_DONE' });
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
      const { input, file, isSending, taskId } = stateRef.current;
      const msg = (text ?? input).trim();
      if (!msg && !file) return;
      if (isSending) return;

      const userParts: Part[] = [];
      if (msg) userParts.push({ type: 'text', text: msg });
      if (file) userParts.push({ type: 'file', file: { name: file.name, mimeType: file.type } });

      const currentFile = file;
      dispatch({ type: 'SEND_START', payload: { userParts } });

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
          dispatch({ type: 'SEND_ERROR', payload: errorText });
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
        dispatch({ type: 'SEND_ERROR', payload: errorText });
      } finally {
        dispatch({ type: 'SEND_COMPLETE' });
        abortRef.current = null;
      }
    },
    [agentId, handleSSEEvent]
  );

  const handleNewConversation = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    dispatch({ type: 'NEW_CONVERSATION' });
    queryClient.invalidateQueries({ queryKey: taskKeys.byAgent(agentId ?? '') });
  }, [agentId, queryClient]);

  const handleSelectTask = useCallback(async (selectedTaskId: string) => {
    if (selectedTaskId === stateRef.current.taskId) return;

    abortRef.current?.abort();
    abortRef.current = null;
    dispatch({ type: 'SELECT_TASK_PREPARE' });

    try {
      const task = await apiClient.get(`/api/tasks/${selectedTaskId}`).json<Task>();
      dispatch({ type: 'SELECT_TASK', payload: task });
    } catch {
      // ignore fetch errors
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const isActive = state.taskState ? ACTIVE_STATES.includes(state.taskState) : false;

  return {
    messages: state.messages,
    artifacts: state.artifacts,
    taskId: state.taskId,
    taskState: state.taskState,
    isSending: state.isSending,
    input: state.input,
    file: state.file,
    activeAgent: state.activeAgent,
    isActive,
    setInput: useCallback((value: string) => dispatch({ type: 'SET_INPUT', payload: value }), []),
    setFile: useCallback((file: File | null) => dispatch({ type: 'SET_FILE', payload: file }), []),
    handleSend,
    handleNewConversation,
    handleSelectTask,
  };
}
