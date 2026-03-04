import { useEffect, useRef } from 'react';
import type { Artifact, Message, Part, Task, TaskState, TaskStatus } from '@a2a/types';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { taskKeys, useTask } from '@/queries';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const API_URL = import.meta.env.VITE_API_URL || '/api';
const ACTIVE_STATES: TaskState[] = ['submitted', 'working', 'input-required'];

function isTaskActive(state: TaskState): boolean {
  return ACTIVE_STATES.includes(state);
}

// ---------------------------------------------------------------------------
// Part renderer
// ---------------------------------------------------------------------------

function PartRenderer({ part }: { part: Part }) {
  switch (part.type) {
    case 'text':
      return <p className="whitespace-pre-wrap text-sm text-foreground">{part.text}</p>;
    case 'file':
      return (
        <div className="rounded-xl border border-border bg-background p-3 text-sm">
          <span className="font-medium">{part.file.name ?? 'File'}</span>
          {part.file.uri && (
            <a
              href={part.file.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 text-primary"
            >
              다운로드
            </a>
          )}
        </div>
      );
    case 'data':
      return (
        <pre className="overflow-auto rounded-xl bg-gray-900 p-3 text-xs text-green-400">
          {JSON.stringify(part.data, null, 2)}
        </pre>
      );
    default:
      return null;
  }
}

// ---------------------------------------------------------------------------
// Message bubble
// ---------------------------------------------------------------------------

function MessageBubble({ message, index }: { message: Message; index: number }) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
      data-test-id={`message-${message.role}-${index}`}
    >
      <div
        className={`max-w-[85%] space-y-2 rounded-2xl px-4 py-3 ${
          isUser
            ? 'rounded-tr-md bg-button-primary text-white'
            : 'rounded-tl-md border border-border bg-background text-foreground'
        }`}
      >
        <span className="mb-1 block text-[10px] font-bold opacity-60">
          {isUser ? '나' : '에이전트'}
        </span>
        {message.parts.map((part) => (
          <PartRenderer
            key={`${index}-${part.type}-${part.type === 'text' ? part.text?.slice(0, 20) : part.type}`}
            part={part}
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const { data: task } = useTask(id!);
  const eventSourceRef = useRef<EventSource | null>(null);

  // SSE for live updates
  const taskState = task?.status.state;
  useEffect(() => {
    if (!taskState || !isTaskActive(taskState) || !id) return;

    const url = `${API_URL}/tasks/${id}/events`;
    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    eventSource.addEventListener('status', (event) => {
      try {
        const data = JSON.parse(event.data) as { status: TaskStatus };
        queryClient.setQueryData<Task>(taskKeys.detail(id), (prev) => {
          if (!prev) return prev;
          return { ...prev, status: data.status };
        });
      } catch {
        /* noop */
      }
    });

    eventSource.addEventListener('artifact', (event) => {
      try {
        const data = JSON.parse(event.data) as { artifact: Artifact };
        queryClient.setQueryData<Task>(taskKeys.detail(id), (prev) => {
          if (!prev) return prev;
          const existing = prev.artifacts ?? [];
          const idx = existing.findIndex((a) => a.index === data.artifact.index);
          const updated =
            idx >= 0
              ? existing.map((a, i) => (i === idx ? data.artifact : a))
              : [...existing, data.artifact];
          return { ...prev, artifacts: updated };
        });
      } catch {
        /* noop */
      }
    });

    eventSource.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data) as { message: Message };
        queryClient.setQueryData<Task>(taskKeys.detail(id), (prev) => {
          if (!prev) return prev;
          return { ...prev, history: [...(prev.history ?? []), data.message] };
        });
      } catch {
        /* noop */
      }
    });

    eventSource.addEventListener('done', () => eventSource.close());
    eventSource.onerror = () => eventSource.close();

    return () => {
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [taskState, id, queryClient]);

  const messages = task.history ?? [];

  return (
    <div
      className="flex h-screen flex-col bg-background"
      style={{ paddingTop: 'var(--sat)' }}
    >
      {/* Header */}
      <header className="flex shrink-0 items-center gap-3 bg-background px-4 py-3 shadow-sm">
        <Link
          to="/activity"
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
          data-test-id="task-detail-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-sm font-bold text-foreground">작업 상세</h1>
          <p className="text-[10px] text-muted-foreground">
            {task.status.state}
            {isTaskActive(task.status.state) && ' · 실시간'}
          </p>
        </div>
        {isTaskActive(task.status.state) && (
          <span className="flex items-center gap-1 text-xs text-primary">
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Live
          </span>
        )}
      </header>

      {/* Messages */}
      <div
        className="flex-1 space-y-4 overflow-y-auto px-4 py-6"
        data-test-id="task-detail-messages"
      >
        {messages.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">아직 메시지가 없습니다</p>
        ) : (
          messages.map((msg, i) => (
            <MessageBubble
              key={`${msg.role}-${i}`}
              message={msg}
              index={i}
            />
          ))
        )}
      </div>
    </div>
  );
}
