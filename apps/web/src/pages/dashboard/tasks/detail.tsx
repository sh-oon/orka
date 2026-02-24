import { useEffect, useRef, useState } from 'react';
import type { Artifact, Message, Part, Task, TaskState, TaskStatus } from '@a2a/types';
import { Badge } from '@a2a/ui';
import { Link, useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const API_URL = import.meta.env.VITE_API_URL || '/api';

const stateVariant: Record<string, 'default' | 'success' | 'warning' | 'destructive' | 'secondary'> = {
  submitted: 'secondary',
  working: 'warning',
  'input-required': 'warning',
  completed: 'success',
  canceled: 'default',
  failed: 'destructive',
  unknown: 'default',
};

const ACTIVE_STATES: TaskState[] = ['submitted', 'working', 'input-required'];

/**
 * Generate a stable key for a Part based on its content.
 * Uses a prefix + sequential counter scoped per render to avoid collisions
 * when multiple parts share the same type.
 */
function buildPartKeys(parts: Part[], prefix: string): string[] {
  const counts = new Map<string, number>();
  return parts.map((part) => {
    const base = part.type;
    const count = counts.get(base) ?? 0;
    counts.set(base, count + 1);
    return `${prefix}-${base}-${count}`;
  });
}

function isTaskActive(state: TaskState): boolean {
  return ACTIVE_STATES.includes(state);
}

// ---------------------------------------------------------------------------
// Part renderer
// ---------------------------------------------------------------------------

function PartRenderer({ part }: { part: Part }) {
  switch (part.type) {
    case 'text':
      return <p className="whitespace-pre-wrap text-sm">{part.text}</p>;
    case 'file':
      return (
        <div className="rounded-md border border-gray-200 bg-gray-50 p-2 text-sm">
          <span className="font-medium">{part.file.name ?? 'File'}</span>
          {part.file.mimeType && <span className="ml-2 text-gray-500">({part.file.mimeType})</span>}
          {part.file.uri && (
            <a
              href={part.file.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 text-blue-600 hover:underline"
            >
              Download
            </a>
          )}
        </div>
      );
    case 'data':
      return (
        <pre className="overflow-auto rounded-md bg-gray-900 p-3 text-xs text-green-400">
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

function MessageBubble({ message, messageKey }: { message: Message; messageKey: string }) {
  const isUser = message.role === 'user';
  const partKeys = buildPartKeys(message.parts, messageKey);

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
      data-test-id={`message-${message.role}`}
    >
      <div
        className={`max-w-[80%] space-y-2 rounded-lg px-4 py-3 ${
          isUser ? 'bg-blue-600 text-white' : 'border border-gray-200 bg-gray-50 text-gray-900'
        }`}
      >
        <span className="mb-1 block text-xs font-medium opacity-70">
          {isUser ? 'User' : 'Agent'}
        </span>
        {message.parts.map((part, partIdx) => (
          <PartRenderer
            key={partKeys[partIdx]}
            part={part}
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Artifact card
// ---------------------------------------------------------------------------

function ArtifactCard({ artifact }: { artifact: Artifact }) {
  return (
    <div
      className="rounded-lg border border-gray-200 bg-white p-4"
      data-test-id={`artifact-${artifact.index}`}
    >
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-gray-900">
          {artifact.name ?? `Artifact #${artifact.index}`}
        </h4>
        <span className="text-xs text-gray-400">Index: {artifact.index}</span>
      </div>
      {artifact.description && <p className="mt-1 text-sm text-gray-500">{artifact.description}</p>}
      <div className="mt-3 space-y-2">
        {artifact.parts.map((part, partIndex) => (
          <PartRenderer
            key={`artifact-${artifact.index}-part-${partIndex}`}
            part={part}
          />
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Status timeline
// ---------------------------------------------------------------------------

function StatusTimeline({ entries }: { entries: TaskStatus[] }) {
  return (
    <div
      className="space-y-3"
      data-test-id="task-status-history"
    >
      {entries.map((status, index) => (
        <div
          key={`${status.state}-${status.timestamp}`}
          className="flex items-start gap-3"
        >
          <div className="flex flex-col items-center">
            <div
              className={`h-2.5 w-2.5 rounded-full ${index === 0 ? 'bg-blue-500' : 'bg-gray-300'}`}
              aria-hidden="true"
            />
            {index < entries.length - 1 && (
              <div
                className="h-6 w-px bg-gray-200"
                aria-hidden="true"
              />
            )}
          </div>
          <div className="-mt-0.5">
            <div className="flex items-center gap-2">
              <Badge variant={stateVariant[status.state] ?? 'default'}>{status.state}</Badge>
              <span className="text-xs text-gray-400">
                {new Date(status.timestamp).toLocaleString()}
              </span>
            </div>
            {status.message && status.message.parts.length > 0 && (
              <div className="mt-1 text-sm text-gray-600">
                {status.message.parts.map((part, pIndex) => (
                  <PartRenderer
                    key={`${status.state}-${status.timestamp}-part-${pIndex}`}
                    part={part}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();

  const [task, setTask] = useState<Task | null>(null);
  const [statusHistory, setStatusHistory] = useState<TaskStatus[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const eventSourceRef = useRef<EventSource | null>(null);

  // Load task
  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    api<Task>(`/api/tasks/${id}`)
      .then((data) => {
        if (cancelled) return;
        setTask(data);
        // Build status history from metadata or fallback to single status
        if (data.metadata && Array.isArray(data.metadata.statusHistory)) {
          setStatusHistory(data.metadata.statusHistory as TaskStatus[]);
        } else {
          setStatusHistory([data.status]);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load task');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // SSE for live updates when task is active
  useEffect(() => {
    if (!task || !isTaskActive(task.status.state) || !id) return;

    const url = `${API_URL}/tasks/${id}/events`;
    const eventSource = new EventSource(url);
    eventSourceRef.current = eventSource;

    eventSource.addEventListener('status', (event) => {
      try {
        const data = JSON.parse(event.data) as { status: TaskStatus };
        setTask((prev) => {
          if (!prev) return prev;
          return { ...prev, status: data.status };
        });
        setStatusHistory((prev) => [data.status, ...prev]);
      } catch {
        // Ignore malformed SSE data
      }
    });

    eventSource.addEventListener('artifact', (event) => {
      try {
        const data = JSON.parse(event.data) as { artifact: Artifact };
        setTask((prev) => {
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
        // Ignore malformed SSE data
      }
    });

    eventSource.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data) as { message: Message };
        setTask((prev) => {
          if (!prev) return prev;
          const history = prev.history ?? [];
          return { ...prev, history: [...history, data.message] };
        });
      } catch {
        // Ignore malformed SSE data
      }
    });

    eventSource.addEventListener('done', () => {
      eventSource.close();
    });

    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => {
      eventSource.close();
      eventSourceRef.current = null;
    };
  }, [task?.status.state, id, task]);

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-20 text-gray-500"
        data-test-id="task-detail-loading"
      >
        Loading task details...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700"
        data-test-id="task-detail-error"
      >
        {error}
      </div>
    );
  }

  if (!task) {
    return (
      <div
        className="text-gray-500"
        data-test-id="task-detail-not-found"
      >
        Task not found
      </div>
    );
  }

  const messages = task.history ?? [];
  const artifacts = task.artifacts ?? [];

  return (
    <section aria-label="Task detail">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-4"
      >
        <ol className="flex items-center gap-1 text-sm text-gray-500">
          <li>
            <Link
              to="/dashboard/tasks"
              className="hover:text-gray-700"
            >
              Tasks
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-gray-900">
            {task.id.length > 20 ? `${task.id.slice(0, 20)}...` : task.id}
          </li>
        </ol>
      </nav>

      {/* Header */}
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold text-gray-900">Task Detail</h1>
        <Badge
          variant={stateVariant[task.status.state] ?? 'default'}
          data-test-id="task-detail-state"
        >
          {task.status.state}
        </Badge>
        {isTaskActive(task.status.state) && (
          <span className="inline-flex items-center gap-1 text-xs text-blue-600">
            <span
              className="h-2 w-2 animate-pulse rounded-full bg-blue-500"
              aria-hidden="true"
            />
            Live
          </span>
        )}
      </div>

      <div className="mt-6 space-y-6">
        {/* Info card */}
        <Card data-test-id="task-detail-info">
          <CardHeader>
            <CardTitle>Info</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="font-medium text-gray-500">Task ID</dt>
                <dd
                  className="mt-1 break-all font-mono text-gray-900"
                  data-test-id="task-detail-id"
                >
                  {task.id}
                </dd>
              </div>
              {task.sessionId && (
                <div>
                  <dt className="font-medium text-gray-500">Session ID</dt>
                  <dd className="mt-1 break-all font-mono text-gray-900">{task.sessionId}</dd>
                </div>
              )}
              <div>
                <dt className="font-medium text-gray-500">State</dt>
                <dd className="mt-1">
                  <Badge variant={stateVariant[task.status.state] ?? 'default'}>
                    {task.status.state}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="font-medium text-gray-500">Last Updated</dt>
                <dd className="mt-1 text-gray-900">
                  {new Date(task.status.timestamp).toLocaleString()}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Messages */}
        <Card>
          <CardHeader>
            <CardTitle>Messages ({messages.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {messages.length === 0 ? (
              <p
                className="text-sm text-gray-400"
                data-test-id="task-no-messages"
              >
                No messages yet
              </p>
            ) : (
              <div
                className="space-y-4"
                data-test-id="task-messages"
              >
                {messages.map((message, index) => {
                  const msgKey = `${message.role}-${index}`;
                  return (
                    <MessageBubble
                      key={msgKey}
                      messageKey={msgKey}
                      message={message}
                    />
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Artifacts */}
        {artifacts.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Artifacts ({artifacts.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div
                className="space-y-4"
                data-test-id="task-artifacts"
              >
                {artifacts.map((artifact) => (
                  <ArtifactCard
                    key={artifact.index}
                    artifact={artifact}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Status history */}
        <Card>
          <CardHeader>
            <CardTitle>Status History</CardTitle>
          </CardHeader>
          <CardContent>
            {statusHistory.length === 0 ? (
              <p className="text-sm text-gray-400">No status history available</p>
            ) : (
              <StatusTimeline entries={statusHistory} />
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
