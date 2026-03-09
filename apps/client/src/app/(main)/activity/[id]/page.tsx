'use client';

import { Suspense, useEffect, useRef } from 'react';
import type { Artifact, Message, Part, Task, TaskState, TaskStatus } from '@a2a/types';
import { Flex, Text } from '@a2a/ui';
import { useQueryClient } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { taskKeys, useTask } from '@/queries';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const API_URL = '/api';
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
      return (
        <Text
          as="p"
          typography="body-sm-regular"
          className="whitespace-pre-wrap"
        >
          {part.text}
        </Text>
      );
    case 'file':
      return (
        <div className="rounded-xl border border-border bg-background p-3">
          <Text
            as="span"
            typography="body-sm-medium"
          >
            {part.file.name ?? 'File'}
          </Text>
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
        <pre className="overflow-auto rounded-xl bg-gray-900 p-3 text-xs text-green-400 dark:bg-gray-800">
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
        <Text
          as="span"
          typography="body-xs-bold"
          className="mb-1 block opacity-60"
        >
          {isUser ? '나' : '에이전트'}
        </Text>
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

function TaskDetailContent({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const { data: task } = useTask(id);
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
    eventSource.onerror = () => {
      if (eventSource.readyState === EventSource.CLOSED) {
        eventSource.close();
      }
    };

    return () => {
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [taskState, id, queryClient]);

  const messages = task.history ?? [];

  return (
    <Flex
      direction="column"
      className="h-full bg-background"
    >
      {/* Header */}
      <Flex
        as="header"
        align="center"
        gap={3}
        className="shrink-0 bg-background px-4 py-3 shadow-sm"
      >
        <Link
          href="/activity"
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
          data-test-id="task-detail-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="min-w-0 flex-1">
          <Text
            as="h1"
            typography="body-sm-bold"
          >
            작업 상세
          </Text>
          <Text
            as="p"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            {task.status.state}
            {isTaskActive(task.status.state) && ' · 실시간'}
          </Text>
        </div>
        {isTaskActive(task.status.state) && (
          <Text
            as="span"
            typography="body-xs-regular"
            className="flex items-center gap-1 text-primary"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-primary" />
            Live
          </Text>
        )}
      </Flex>

      {/* Messages */}
      <div
        className="flex-1 space-y-4 overflow-y-auto px-4 py-6"
        data-test-id="task-detail-messages"
      >
        {messages.length === 0 ? (
          <Text
            as="p"
            typography="body-sm-regular"
            align="center"
            className="py-12 text-muted-foreground"
          >
            아직 메시지가 없습니다
          </Text>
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
    </Flex>
  );
}

export default function TaskDetailRoute() {
  const params = useParams<{ id: string }>();

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <TaskDetailContent id={params.id} />
      </Suspense>
    </ErrorBoundary>
  );
}
