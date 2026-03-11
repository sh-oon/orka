/**
 * Standard JSON-RPC 2.0 error codes.
 */

/** The JSON payload could not be parsed. */
export const PARSE_ERROR = -32700 as const;

/** The request object is not a valid JSON-RPC 2.0 request. */
export const INVALID_REQUEST = -32600 as const;

/** The requested method does not exist or is not available. */
export const METHOD_NOT_FOUND = -32601 as const;

/** Invalid method parameters. */
export const INVALID_PARAMS = -32602 as const;

/** Internal JSON-RPC error. */
export const INTERNAL_ERROR = -32603 as const;

/**
 * A2A protocol-specific error codes.
 */

/** The requested task was not found. */
export const TASK_NOT_FOUND = -32001 as const;

/** The task cannot be canceled in its current state. */
export const TASK_NOT_CANCELABLE = -32002 as const;

/** The agent does not support push notifications. */
export const PUSH_NOTIFICATION_NOT_SUPPORTED = -32003 as const;

/** The requested operation is not supported by the agent. */
export const UNSUPPORTED_OPERATION = -32004 as const;

/** The provided content type is not supported. */
export const CONTENT_TYPE_NOT_SUPPORTED = -32005 as const;

/** The request is not authorized. */
export const UNAUTHORIZED = -32006 as const;

/**
 * A mapping of all A2A error codes for programmatic access.
 */
export const A2AErrorCodes = {
  PARSE_ERROR,
  INVALID_REQUEST,
  METHOD_NOT_FOUND,
  INVALID_PARAMS,
  INTERNAL_ERROR,
  TASK_NOT_FOUND,
  TASK_NOT_CANCELABLE,
  PUSH_NOTIFICATION_NOT_SUPPORTED,
  UNSUPPORTED_OPERATION,
  CONTENT_TYPE_NOT_SUPPORTED,
  UNAUTHORIZED,
} as const;

/**
 * Type representing any valid A2A error code value.
 */
export type A2AErrorCode = (typeof A2AErrorCodes)[keyof typeof A2AErrorCodes];
