import type { AgentAuthentication } from './agent-card';
import type { Artifact, Message } from './message';

/**
 * The set of possible states a task can be in during its lifecycle.
 */
export type TaskState =
  | 'submitted'
  | 'working'
  | 'input-required'
  | 'completed'
  | 'canceled'
  | 'failed'
  | 'unknown';

/**
 * Represents the current status of a task, including its state and an optional message.
 */
export interface TaskStatus {
  /** The current state of the task. */
  state: TaskState;
  /** An optional message providing additional context about the status. */
  message?: Message;
  /** ISO 8601 timestamp of when this status was recorded. */
  timestamp: string;
}

/**
 * Represents a task being executed by an agent.
 */
export interface Task {
  /** Unique identifier for the task. */
  id: string;
  /** Optional session identifier for grouping related tasks. */
  sessionId?: string;
  /** The current status of the task. */
  status: TaskStatus;
  /** Optional history of messages exchanged during this task. */
  history?: Message[];
  /** Optional list of artifacts produced by the task. */
  artifacts?: Artifact[];
  /** Optional metadata associated with the task. */
  metadata?: Record<string, unknown>;
}

/**
 * Parameters for querying a task's current state.
 */
export interface TaskQueryParams {
  /** The ID of the task to query. */
  id: string;
  /** Optional limit on the number of history messages to return. */
  historyLength?: number;
  /** Optional metadata to include with the query. */
  metadata?: Record<string, unknown>;
}

/**
 * Parameters that identify a task by its ID.
 */
export interface TaskIdParams {
  /** The ID of the task. */
  id: string;
  /** Optional metadata to include with the request. */
  metadata?: Record<string, unknown>;
}

/**
 * Configuration for push notifications for a specific task.
 */
export interface PushNotificationConfig {
  /** The URL to send push notifications to. */
  url: string;
  /** Optional token for authenticating push notification delivery. */
  token?: string;
  /** Optional authentication configuration for the push notification endpoint. */
  authentication?: AgentAuthentication;
}

/**
 * Parameters for setting push notification configuration on a task.
 */
export interface TaskPushNotificationConfig {
  /** The ID of the task. */
  id: string;
  /** The push notification configuration to apply. */
  pushNotificationConfig: PushNotificationConfig;
}

/**
 * Parameters for sending a message to an agent, creating or continuing a task.
 */
export interface TaskSendParams {
  /** The ID of the task. */
  id: string;
  /** Optional session identifier for grouping related tasks. */
  sessionId?: string;
  /** The message to send to the agent. */
  message: Message;
  /** Optional list of accepted output MIME types. */
  acceptedOutputModes?: string[];
  /** Optional push notification configuration for receiving task updates. */
  pushNotification?: PushNotificationConfig;
  /** Optional limit on the number of history messages to return in the response. */
  historyLength?: number;
  /** Optional metadata to include with the request. */
  metadata?: Record<string, unknown>;
}
