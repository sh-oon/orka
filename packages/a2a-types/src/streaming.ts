import type { Artifact } from './message';
import type { TaskStatus } from './task';

/**
 * An SSE event indicating a task status update during streaming.
 */
export interface TaskStatusUpdateEvent {
  /** Discriminant field for narrowing the SSEEvent union. */
  type: 'status';
  /** The ID of the task this event pertains to. */
  id: string;
  /** The updated task status. */
  status: TaskStatus;
  /** Whether this is the final status update for the task. */
  final: boolean;
  /** Optional metadata associated with the event. */
  metadata?: Record<string, unknown>;
}

/**
 * An SSE event indicating a task artifact update during streaming.
 */
export interface TaskArtifactUpdateEvent {
  /** Discriminant field for narrowing the SSEEvent union. */
  type: 'artifact';
  /** The ID of the task this event pertains to. */
  id: string;
  /** The artifact being created or updated. */
  artifact: Artifact;
  /** Optional metadata associated with the event. */
  metadata?: Record<string, unknown>;
}

/**
 * Union type of all possible SSE events emitted during A2A streaming.
 */
export type SSEEvent = TaskStatusUpdateEvent | TaskArtifactUpdateEvent;
