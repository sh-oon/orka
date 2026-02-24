import type {
  Task,
  TaskIdParams,
  TaskPushNotificationConfig,
  TaskQueryParams,
  TaskSendParams,
} from './task';

/**
 * A JSON-RPC 2.0 request object.
 */
export interface JSONRPCRequest {
  /** JSON-RPC protocol version. Always "2.0". */
  jsonrpc: '2.0';
  /** Unique identifier for the request. */
  id: string | number;
  /** The method to invoke. */
  method: string;
  /** Optional parameters for the method. */
  params?: unknown;
}

/**
 * A JSON-RPC 2.0 error object returned when a request fails.
 */
export interface JSONRPCError {
  /** A numeric error code. */
  code: number;
  /** A human-readable error message. */
  message: string;
  /** Optional additional data about the error. */
  data?: unknown;
}

/**
 * A JSON-RPC 2.0 response object.
 */
export interface JSONRPCResponse {
  /** JSON-RPC protocol version. Always "2.0". */
  jsonrpc: '2.0';
  /** The ID of the request this response corresponds to. */
  id: string | number;
  /** The result of the method invocation, present on success. */
  result?: unknown;
  /** The error object, present on failure. */
  error?: JSONRPCError;
}

/**
 * The set of method names defined by the A2A protocol.
 */
export type A2AMethod =
  | 'message/send'
  | 'message/stream'
  | 'tasks/get'
  | 'tasks/cancel'
  | 'tasks/pushNotification/set'
  | 'tasks/pushNotification/get'
  | 'tasks/resubscribe';

/**
 * A2A JSON-RPC request to send a message to an agent.
 */
export interface SendMessageRequest extends JSONRPCRequest {
  method: 'message/send';
  params: TaskSendParams;
}

/**
 * A2A JSON-RPC request to stream a message to an agent via SSE.
 */
export interface StreamMessageRequest extends JSONRPCRequest {
  method: 'message/stream';
  params: TaskSendParams;
}

/**
 * A2A JSON-RPC request to retrieve the current state of a task.
 */
export interface GetTaskRequest extends JSONRPCRequest {
  method: 'tasks/get';
  params: TaskQueryParams;
}

/**
 * A2A JSON-RPC request to cancel a running task.
 */
export interface CancelTaskRequest extends JSONRPCRequest {
  method: 'tasks/cancel';
  params: TaskIdParams;
}

/**
 * A2A JSON-RPC request to set push notification configuration for a task.
 */
export interface SetPushNotificationRequest extends JSONRPCRequest {
  method: 'tasks/pushNotification/set';
  params: TaskPushNotificationConfig;
}

/**
 * A2A JSON-RPC request to get push notification configuration for a task.
 */
export interface GetPushNotificationRequest extends JSONRPCRequest {
  method: 'tasks/pushNotification/get';
  params: TaskIdParams;
}

/**
 * A2A JSON-RPC request to resubscribe to task updates.
 */
export interface ResubscribeRequest extends JSONRPCRequest {
  method: 'tasks/resubscribe';
  params: TaskIdParams;
}

/**
 * A2A JSON-RPC response for a send message request.
 */
export interface SendMessageResponse extends JSONRPCResponse {
  result?: Task;
  error?: JSONRPCError;
}

/**
 * A2A JSON-RPC response for a get task request.
 */
export interface GetTaskResponse extends JSONRPCResponse {
  result?: Task;
  error?: JSONRPCError;
}

/**
 * A2A JSON-RPC response for a cancel task request.
 */
export interface CancelTaskResponse extends JSONRPCResponse {
  result?: Task;
  error?: JSONRPCError;
}
