/**
 * The role of a message sender in an A2A conversation.
 */
export type Role = 'user' | 'agent';

/**
 * A text content part within a message.
 */
export interface TextPart {
  type: 'text';
  /** The text content. */
  text: string;
}

/**
 * A file content part within a message.
 * Files can be provided inline as base64-encoded bytes or referenced by URI.
 */
export interface FilePart {
  type: 'file';
  file: {
    /** Optional human-readable file name. */
    name?: string;
    /** MIME type of the file (e.g., "image/png", "application/pdf"). */
    mimeType?: string;
    /** Base64-encoded file content. Mutually exclusive with `uri`. */
    bytes?: string;
    /** URI pointing to the file content. Mutually exclusive with `bytes`. */
    uri?: string;
  };
}

/**
 * A structured data content part within a message.
 */
export interface DataPart {
  type: 'data';
  /** Arbitrary structured data. */
  data: Record<string, unknown>;
}

/**
 * A content part within a message. Can be text, a file, or structured data.
 */
export type Part = TextPart | FilePart | DataPart;

/**
 * A message exchanged between a user and an agent.
 */
export interface Message {
  /** The role of the sender. */
  role: Role;
  /** The content parts of the message. */
  parts: Part[];
  /** Optional metadata associated with the message. */
  metadata?: Record<string, unknown>;
}

/**
 * An artifact produced by an agent during task execution.
 * Artifacts represent output data such as generated files, structured results, etc.
 */
export interface Artifact {
  /** Optional human-readable name for the artifact. */
  name?: string;
  /** Optional description of the artifact. */
  description?: string;
  /** The content parts of the artifact. */
  parts: Part[];
  /** The index of this artifact within the task's artifact list. */
  index: number;
  /** Whether this artifact should be appended to a previous artifact at the same index. */
  append?: boolean;
  /** Whether this is the last chunk of a multi-chunk artifact. */
  lastChunk?: boolean;
  /** Optional metadata associated with the artifact. */
  metadata?: Record<string, unknown>;
}
