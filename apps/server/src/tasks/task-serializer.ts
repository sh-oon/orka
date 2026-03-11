import { TasksService } from './tasks.service';

type TaskDetail = Awaited<ReturnType<TasksService['findOne']>>;
type TaskSummary = Awaited<ReturnType<TasksService['findByAgent']>>[number];

function serializeState(state: string): string {
  return state.toLowerCase().replaceAll('_', '-');
}

function serializeStatus(task: {
  state: string;
  updatedAt: Date;
  statusHistory?: { timestamp: Date }[];
}) {
  const latestStatus = task.statusHistory?.[0];
  return {
    state: serializeState(task.state),
    timestamp: latestStatus?.timestamp?.toISOString() ?? task.updatedAt.toISOString(),
  };
}

export function serializeTaskDetail(task: TaskDetail, historyLength?: number) {
  const history = task.messages ?? [];
  const limitedHistory = historyLength != null ? history.slice(-historyLength) : history;

  return {
    id: task.id,
    sessionId: task.sessionId,
    status: serializeStatus(task),
    history: limitedHistory.map((m) => ({
      role: m.role,
      parts: m.parts,
      metadata: m.metadata,
    })),
    artifacts: (task.artifacts ?? []).map((a) => ({
      name: a.name,
      description: a.description,
      parts: a.parts,
      index: a.index,
      append: a.append,
      lastChunk: a.lastChunk,
      metadata: a.metadata,
    })),
    metadata: task.metadata,
  };
}

export function serializeTaskSummary(
  task: TaskSummary & { messages?: { role: string; parts: unknown; metadata: unknown }[] }
) {
  return {
    id: task.id,
    sessionId: task.sessionId,
    status: serializeStatus(task),
    ...(task.messages?.length
      ? {
          history: task.messages.map((m) => ({
            role: m.role,
            parts: m.parts,
            metadata: m.metadata,
          })),
        }
      : {}),
    metadata: task.metadata,
  };
}
