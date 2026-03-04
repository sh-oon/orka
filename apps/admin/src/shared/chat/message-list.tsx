import { useCallback, useEffect, useRef, useState } from 'react';
import type { Artifact, Message, Part } from '@a2a/types';
import { Badge, EmptyState, Icon, Spinner, Text } from '@a2a/ui';
import Markdown from 'react-markdown';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import type { DelegationInfo } from '@/hooks/use-conversation';
import { isDelegationMessage } from '@/hooks/use-conversation';
import rehypeHighlightLite from '@/shared/lib/rehype-highlight-lite';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/ui/table';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isStatusMessage(msg: Message): boolean {
  const meta = msg.metadata as Record<string, unknown> | undefined;
  return msg.role === 'agent' && meta?.type === 'status';
}

function isErrorMessage(msg: Message): boolean {
  const meta = msg.metadata as Record<string, unknown> | undefined;
  return msg.role === 'agent' && meta?.type === 'error';
}

function getTextFromMessage(msg: Message): string {
  const textPart = msg.parts.find((p) => p.type === 'text');
  return textPart?.type === 'text' ? textPart.text : '';
}

// ---------------------------------------------------------------------------
// Message segments — groups consecutive status messages into thinking blocks
// ---------------------------------------------------------------------------

type MessageSegment =
  | { kind: 'message'; message: Message; index: number }
  | { kind: 'delegation'; message: Message; info: DelegationInfo; index: number }
  | { kind: 'thinking'; messages: Message[]; startIndex: number };

function groupMessages(messages: Message[]): MessageSegment[] {
  const segments: MessageSegment[] = [];
  let thinkingBatch: Message[] = [];
  let thinkingStart = 0;

  const flushThinking = () => {
    if (thinkingBatch.length > 0) {
      segments.push({ kind: 'thinking', messages: thinkingBatch, startIndex: thinkingStart });
      thinkingBatch = [];
    }
  };

  for (let i = 0; i < messages.length; i++) {
    const msg = messages[i];

    if (isStatusMessage(msg)) {
      if (thinkingBatch.length === 0) thinkingStart = i;
      thinkingBatch.push(msg);
      continue;
    }

    flushThinking();

    const delegation = isDelegationMessage(msg);
    if (delegation) {
      segments.push({ kind: 'delegation', message: msg, info: delegation, index: i });
    } else {
      segments.push({ kind: 'message', message: msg, index: i });
    }
  }

  flushThinking();
  return segments;
}

// ---------------------------------------------------------------------------
// ThinkingBlock — step-based timeline
// ---------------------------------------------------------------------------

interface StepInfo {
  step: string;
  startText: string;
  endText?: string;
  completed: boolean;
}

function extractSteps(messages: Message[]): StepInfo[] {
  const stepMap = new Map<string, StepInfo>();
  const order: string[] = [];

  for (const msg of messages) {
    const meta = msg.metadata as Record<string, unknown> | undefined;
    const text = getTextFromMessage(msg);
    const step = (meta?.step as string) ?? '';
    const phase = (meta?.phase as string) ?? '';

    if (!step) continue;

    if (!stepMap.has(step)) {
      stepMap.set(step, { step, startText: text, completed: false });
      order.push(step);
    }

    const info = stepMap.get(step)!;
    if (phase === 'start') {
      info.startText = text;
    } else if (phase === 'end') {
      info.endText = text;
      info.completed = true;
    }
  }

  return order.map((s) => stepMap.get(s)!);
}

function ThinkingBlock({
  messages,
  isLast,
  isActive,
}: {
  messages: Message[];
  isLast: boolean;
  isActive: boolean;
}) {
  const isThinking = isLast && isActive;
  const [expanded, setExpanded] = useState(false);
  const steps = extractSteps(messages);
  const lastText = getTextFromMessage(messages[messages.length - 1]);

  // Summary for collapsed state
  const completedCount = steps.filter((s) => s.completed).length;
  const summary = isThinking ? lastText : `Prepared in ${completedCount} steps`;

  return (
    <div data-test-id="conversation-thinking-block">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left transition-colors hover:bg-gray-50"
      >
        {isThinking ? (
          <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600" />
        ) : (
          <Icon
            name="sparkles"
            size={14}
            className="text-gray-400"
          />
        )}
        <Text
          as="span"
          typography="body-xs-medium"
          className="text-muted-foreground"
        >
          {summary}
        </Text>
        <Icon
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={12}
          className="ml-auto text-gray-400"
        />
      </button>

      {expanded && (
        <div className="ml-5 mt-1.5 space-y-1.5 border-l-2 border-gray-200 pl-3">
          {steps.map((step) => (
            <div
              key={step.step}
              className="flex items-start gap-2"
            >
              {step.completed ? (
                <Icon
                  name="check"
                  size={12}
                  className="mt-0.5 shrink-0 text-green-500"
                />
              ) : (
                <div className="mt-1 h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-blue-400" />
              )}
              <div className="min-w-0">
                <Text
                  as="p"
                  typography="body-xs-medium"
                  className={step.completed ? 'text-gray-700' : 'text-blue-600'}
                >
                  {step.endText ?? step.startText}
                </Text>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// PartRenderer
// ---------------------------------------------------------------------------

export function PartRenderer({ part }: { part: Part }) {
  switch (part.type) {
    case 'text':
      return (
        <div className="max-w-none">
          <Markdown
            remarkPlugins={[remarkGfm, remarkMath]}
            rehypePlugins={[rehypeKatex, rehypeHighlightLite]}
            components={{
              h1: ({ children }) => (
                <Text
                  as="h1"
                  typography="title-xl-bold"
                  className="mb-3 mt-6 first:mt-0"
                >
                  {children}
                </Text>
              ),
              h2: ({ children }) => (
                <Text
                  as="h2"
                  typography="title-lg-semibold"
                  className="mb-2 mt-5 first:mt-0"
                >
                  {children}
                </Text>
              ),
              h3: ({ children }) => (
                <Text
                  as="h3"
                  typography="title-md-semibold"
                  className="mb-2 mt-4 first:mt-0"
                >
                  {children}
                </Text>
              ),
              h4: ({ children }) => (
                <Text
                  as="h4"
                  typography="title-sm-semibold"
                  className="mb-1.5 mt-3 first:mt-0"
                >
                  {children}
                </Text>
              ),
              p: ({ children }) => (
                <Text
                  as="p"
                  typography="body-md-regular"
                  className="mb-3 leading-relaxed last:mb-0"
                >
                  {children}
                </Text>
              ),
              strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
              em: ({ children }) => <em className="italic">{children}</em>,
              a: ({ href, children }) => (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-blue-600 underline decoration-blue-200 underline-offset-2 transition-colors hover:text-blue-700 hover:decoration-blue-400"
                >
                  {children}
                </a>
              ),
              blockquote: ({ children }) => (
                <blockquote className="my-3 border-l-[3px] border-gray-300 pl-4 text-gray-600 [&>p]:mb-1.5">
                  {children}
                </blockquote>
              ),
              ul: ({ children }) => (
                <ul className="mb-3 ml-5 list-disc space-y-1 last:mb-0 marker:text-gray-400">
                  {children}
                </ul>
              ),
              ol: ({ children }) => (
                <ol className="mb-3 ml-5 list-decimal space-y-1 last:mb-0 marker:text-gray-500">
                  {children}
                </ol>
              ),
              li: ({ children }) => <li className="body-md-regular leading-relaxed">{children}</li>,
              code: ({ className, children }) => {
                if (className) {
                  return <code className={className}>{children}</code>;
                }
                return (
                  <code className="rounded-md bg-gray-200/60 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-gray-800">
                    {children}
                  </code>
                );
              },
              pre: ({ children }) => (
                <pre className="my-3 overflow-x-auto rounded-lg bg-gray-900 p-4 font-mono text-[0.85rem] leading-relaxed text-gray-100 last:mb-0">
                  {children}
                </pre>
              ),
              hr: () => <hr className="my-5 border-gray-200" />,
              table: ({ children }) => <Table>{children}</Table>,
              thead: ({ children }) => <TableHeader>{children}</TableHeader>,
              tbody: ({ children }) => <TableBody>{children}</TableBody>,
              tr: ({ children }) => <TableRow>{children}</TableRow>,
              th: ({ children }) => <TableHead>{children}</TableHead>,
              td: ({ children }) => <TableCell>{children}</TableCell>,
            }}
          >
            {part.text}
          </Markdown>
        </div>
      );
    case 'file': {
      const handleDownload = () => {
        const fileData = part.file as Record<string, unknown>;
        if (fileData.bytes && typeof fileData.bytes === 'string') {
          const binary = atob(fileData.bytes);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          const blob = new Blob([bytes], {
            type: (fileData.mimeType as string) || 'application/octet-stream',
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = (fileData.name as string) || 'download';
          a.click();
          URL.revokeObjectURL(url);
        }
      };

      const fileData = part.file as Record<string, unknown>;
      const hasBytes = Boolean(fileData.bytes && typeof fileData.bytes === 'string');

      return (
        <div className="flex items-center gap-2 rounded-md border border-gray-200 bg-gray-50 p-2">
          <Icon
            name="file-down"
            size={16}
            className="shrink-0 text-gray-500"
          />
          <Text
            as="span"
            typography="body-sm-medium"
          >
            {part.file.name ?? 'File'}
          </Text>
          {part.file.mimeType && (
            <Text
              as="span"
              typography="body-xs-regular"
              className="text-muted-foreground"
            >
              ({part.file.mimeType})
            </Text>
          )}
          {part.file.uri && (
            <a
              href={part.file.uri}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto text-sm text-blue-600 hover:underline"
            >
              Download
            </a>
          )}
          {hasBytes && (
            <button
              type="button"
              onClick={handleDownload}
              className="ml-auto text-sm font-medium text-blue-600 hover:underline"
              data-test-id="file-download-btn"
            >
              Download
            </button>
          )}
        </div>
      );
    }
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
// DelegationBanner
// ---------------------------------------------------------------------------

export function DelegationBanner({ info }: { info: DelegationInfo }) {
  return (
    <div
      className="flex justify-center"
      data-test-id="conversation-delegation-banner"
    >
      <div className="flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-1.5">
        <Icon
          name="arrow-right-left"
          size={14}
          className="text-blue-600"
        />
        <Text
          as="span"
          typography="body-xs-medium"
          className="text-blue-700"
        >
          {info.agentName}
        </Text>
        <Badge variant="secondary">{info.confidence}%</Badge>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// MessageBubble
// ---------------------------------------------------------------------------

export function MessageBubble({
  message,
  renderPart,
}: {
  message: Message;
  renderPart?: (part: Part, index: number) => React.ReactNode;
}) {
  const isUser = message.role === 'user';
  const isError = isErrorMessage(message);

  const bubbleClass = isUser
    ? 'bg-blue-600 text-white'
    : isError
      ? 'border border-red-300 bg-red-50 text-red-900'
      : 'border border-gray-200 bg-gray-50 text-gray-900';

  const labelClass = isUser ? 'opacity-70' : isError ? 'text-red-500' : 'text-muted-foreground';

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
      data-test-id={`conversation-message-${isError ? 'error' : message.role}`}
    >
      <div className={`max-w-[80%] space-y-2 rounded-lg px-4 py-3 ${bubbleClass}`}>
        {isError && (
          <div className="flex items-center gap-1.5">
            <Icon
              name="alert-triangle"
              size={14}
              className="text-red-500"
            />
            <Text
              as="span"
              typography="body-xs-medium"
              className="text-red-500"
            >
              오류
            </Text>
          </div>
        )}
        {!isError && (
          <Text
            as="span"
            typography="body-xs-medium"
            className={`mb-1 block ${labelClass}`}
          >
            {isUser ? 'You' : 'Agent'}
          </Text>
        )}
        {message.parts.map((part, i) =>
          renderPart ? (
            renderPart(part, i)
          ) : (
            <PartRenderer
              key={`${message.role}-part-${i}`}
              part={part}
            />
          )
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ArtifactCard
// ---------------------------------------------------------------------------

export function ArtifactCard({
  artifact,
  renderArtifact,
}: {
  artifact: Artifact;
  renderArtifact?: (artifact: Artifact) => React.ReactNode;
}) {
  if (renderArtifact) {
    return <>{renderArtifact(artifact)}</>;
  }

  return (
    <Card data-test-id={`conversation-artifact-${artifact.index}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">
            {artifact.name ?? `Artifact #${artifact.index}`}
          </CardTitle>
          <Text
            as="span"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            Index: {artifact.index}
          </Text>
        </div>
        {artifact.description && (
          <Text
            as="p"
            typography="body-sm-regular"
            className="text-muted-foreground"
          >
            {artifact.description}
          </Text>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {artifact.parts.map((part, i) => (
            <PartRenderer
              key={`artifact-${artifact.index}-part-${i}`}
              part={part}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// MessageList
// ---------------------------------------------------------------------------

export interface MessageListProps {
  messages: Message[];
  artifacts: Artifact[];
  isActive: boolean;
  activeAgent: string | null;
  emptyStateTitle?: string;
  emptyStateDescription?: string;
  renderArtifact?: (artifact: Artifact) => React.ReactNode;
  renderPart?: (part: Part, index: number) => React.ReactNode;
  messageFilter?: (message: Message) => boolean;
  beforeMessages?: React.ReactNode;
}

export function MessageList({
  messages,
  artifacts,
  isActive,
  activeAgent,
  emptyStateTitle = 'Start a conversation',
  emptyStateDescription = 'Send a message to begin chatting with this agent.',
  renderArtifact,
  renderPart,
  messageFilter,
  beforeMessages,
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [scrollToBottom]);

  const filtered = messageFilter ? messages.filter(messageFilter) : messages;
  const segments = groupMessages(filtered);
  const isEmpty = segments.length === 0 && !beforeMessages;

  return (
    <div
      className="flex-1 overflow-y-auto px-4 py-4"
      data-test-id="conversation-messages"
    >
      {isEmpty ? (
        <div className="flex h-full items-center justify-center">
          <EmptyState
            icon={
              <Icon
                name="message-square"
                size={40}
              />
            }
            title={emptyStateTitle}
            description={emptyStateDescription}
          />
        </div>
      ) : (
        <div className="space-y-4">
          {beforeMessages}
          {segments.map((seg, i) => {
            if (seg.kind === 'thinking') {
              return (
                <ThinkingBlock
                  key={`thinking-${seg.startIndex}`}
                  messages={seg.messages}
                  isLast={i === segments.length - 1}
                  isActive={isActive}
                />
              );
            }
            if (seg.kind === 'delegation') {
              return (
                <DelegationBanner
                  key={`msg-${seg.index}`}
                  info={seg.info}
                />
              );
            }
            return (
              <MessageBubble
                key={`msg-${seg.index}`}
                message={seg.message}
                renderPart={renderPart}
              />
            );
          })}
          {isActive &&
            !segments.some((s) => s.kind === 'thinking' && s === segments[segments.length - 1]) && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                  <Spinner
                    size="sm"
                    color="muted"
                    label="Agent is thinking"
                  />
                  <Text
                    as="span"
                    typography="body-sm-regular"
                    className="text-muted-foreground"
                  >
                    {activeAgent ? `${activeAgent} is working...` : 'Thinking...'}
                  </Text>
                </div>
              </div>
            )}
        </div>
      )}

      {/* Artifacts */}
      {artifacts.length > 0 && (
        <div
          className="mt-4 space-y-3"
          data-test-id="conversation-artifacts"
        >
          <Text
            as="h3"
            typography="body-sm-semibold"
          >
            Artifacts
          </Text>
          {artifacts.map((artifact) => (
            <ArtifactCard
              key={artifact.index}
              artifact={artifact}
              renderArtifact={renderArtifact}
            />
          ))}
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}
