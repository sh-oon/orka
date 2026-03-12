import { useEffect, useRef } from 'react';
import type { Artifact, Message, Part, Task, TaskState, TaskStatus } from '@orka/types';
import { Flex, Text } from '@orka/ui';
import { useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { AlertCircle, ArrowLeft } from 'lucide-react';
import { ArtifactPreviewCard } from '@/features/artifact-editor/artifact-preview-card';
import { API_URL } from '@/lib/api-client';
import { taskKeys, useTask } from '@/queries';

const ACTIVE_STATES: TaskState[] = ['submitted', 'working', 'input-required'];

function isTaskActive(state: TaskState): boolean {
  return ACTIVE_STATES.includes(state);
}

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

export function TaskDetailContent({ id }: { id: string }) {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { data: task } = useTask(id);
  const eventSourceRef = useRef<EventSource | null>(null);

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
          to="/activity"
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
        {task.status.state === 'failed' && (
          <Text
            as="span"
            typography="body-xs-regular"
            className="flex items-center gap-1 text-red-500"
          >
            <AlertCircle size={14} />
            실패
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

        {/* Error banner */}
        {task.status.state === 'failed' && (
          <div
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950"
            data-test-id="task-error-banner"
          >
            <AlertCircle
              size={18}
              className="mt-0.5 shrink-0 text-red-500"
            />
            <div>
              <Text
                as="p"
                typography="body-sm-bold"
                className="text-red-700 dark:text-red-400"
              >
                작업이 실패했습니다
              </Text>
              <Text
                as="p"
                typography="body-xs-regular"
                className="mt-1 text-red-600 dark:text-red-400"
              >
                {((task.status.message as unknown as Record<string, unknown>)?.error as string) ??
                  '알 수 없는 오류가 발생했습니다. 다시 시도해주세요.'}
              </Text>
            </div>
          </div>
        )}

        {/* Artifacts */}
        {task.artifacts && task.artifacts.length > 0 && (
          <div
            className="space-y-2 pt-4"
            data-test-id="task-detail-artifacts"
          >
            <Text
              as="p"
              typography="body-xs-bold"
              className="text-muted-foreground"
            >
              산출물
            </Text>
            {task.artifacts.map((artifact) => (
              <ArtifactPreviewCard
                key={artifact.index}
                artifact={artifact}
                onClick={() =>
                  navigate({
                    to: '/activity/$id/artifact/$artifactIndex',
                    params: { id, artifactIndex: String(artifact.index) },
                  })
                }
              />
            ))}
          </div>
        )}
      </div>
    </Flex>
  );
}
