import { type ReactNode, useEffect, useRef, useState } from 'react';
import type { Artifact } from '@orka/types';
import { Flex, Text } from '@orka/ui';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Check, ChevronDown, ChevronUp, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ArtifactRenderer } from '@/features/artifact-editor/artifact-renderer';
import type { ChatMessage } from '@/types/chat';
import { ChatInput } from './chat-input';
import { ChatMessageBubble } from './chat-message-bubble';

// ---------------------------------------------------------------------------
// ThinkingBlock
// ---------------------------------------------------------------------------

type ChatSegment =
  | { kind: 'message'; message: ChatMessage }
  | { kind: 'thinking'; messages: ChatMessage[] };

function groupChatMessages(messages: ChatMessage[]): ChatSegment[] {
  const segments: ChatSegment[] = [];
  let batch: ChatMessage[] = [];

  const flush = () => {
    if (batch.length > 0) {
      segments.push({ kind: 'thinking', messages: batch });
      batch = [];
    }
  };

  for (const msg of messages) {
    if (msg.isStatus) {
      batch.push(msg);
    } else {
      flush();
      segments.push({ kind: 'message', message: msg });
    }
  }
  flush();
  return segments;
}

interface StepInfo {
  step: string;
  startText: string;
  endText?: string;
  completed: boolean;
}

function extractSteps(messages: ChatMessage[]): StepInfo[] {
  const stepMap = new Map<string, StepInfo>();
  const order: string[] = [];

  for (const msg of messages) {
    const step = msg.statusStep ?? '';
    if (!step) continue;

    if (!stepMap.has(step)) {
      stepMap.set(step, { step, startText: msg.text, completed: false });
      order.push(step);
    }

    const info = stepMap.get(step)!;
    if (msg.statusPhase === 'start') {
      info.startText = msg.text;
    } else if (msg.statusPhase === 'end') {
      info.endText = msg.text;
      info.completed = true;
    }
  }

  return order.map((s) => stepMap.get(s)!);
}

function ThinkingBlock({
  messages,
  isLast,
  isSending,
}: {
  messages: ChatMessage[];
  isLast: boolean;
  isSending: boolean;
}) {
  const isThinking = isLast && isSending;
  const [expanded, setExpanded] = useState(false);
  const steps = extractSteps(messages);
  const lastText = messages[messages.length - 1].text;

  const completedCount = steps.filter((s) => s.completed).length;
  const summary = isThinking ? lastText : `${completedCount}단계를 거쳐 답변을 준비했어요`;

  return (
    <div
      className="flex justify-start"
      data-test-id="chat-thinking-block"
    >
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="w-full max-w-[85%] text-left"
      >
        <div className="rounded-2xl rounded-tl-md border border-border bg-background px-4 py-2.5">
          <Flex
            align="center"
            gap={2}
          >
            {isThinking ? (
              <div className="h-3 w-3 animate-spin rounded-full border-[1.5px] border-border border-t-foreground" />
            ) : (
              <Sparkles
                size={12}
                className="text-muted-foreground"
              />
            )}
            <Text
              as="span"
              typography="body-xs-regular"
              className="flex-1 truncate text-muted-foreground"
            >
              {summary}
            </Text>
            {expanded ? (
              <ChevronUp
                size={12}
                className="text-muted-foreground"
              />
            ) : (
              <ChevronDown
                size={12}
                className="text-muted-foreground"
              />
            )}
          </Flex>
          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                className="overflow-hidden"
              >
                <div className="mt-2 space-y-1.5 border-t border-border pt-2">
                  {steps.map((step) => (
                    <Flex
                      key={step.step}
                      align="start"
                      gap={2}
                    >
                      {step.completed ? (
                        <Check
                          size={12}
                          className="mt-0.5 shrink-0 text-emerald-500"
                        />
                      ) : (
                        <div className="mt-1 h-2.5 w-2.5 shrink-0 animate-pulse rounded-full bg-primary" />
                      )}
                      <Text
                        as="span"
                        typography="body-xs-regular"
                        className={`leading-relaxed ${step.completed ? 'text-muted-foreground' : 'text-primary'}`}
                      >
                        {step.endText ?? step.startText}
                      </Text>
                    </Flex>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// ChatView
// ---------------------------------------------------------------------------

interface ChatViewProps {
  messages: ChatMessage[];
  isSending: boolean;
  disabled: boolean;
  onSend: (text: string) => void;
  onStop?: () => void;
  backTo?: string;
  headerExtra?: ReactNode;
}

export function ChatView({
  messages,
  isSending,
  disabled,
  onSend,
  onStop,
  backTo = '/',
  headerExtra,
}: ChatViewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [activeArtifact, setActiveArtifact] = useState<Artifact | null>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleArtifactClick = (artifact: Artifact) => {
    setActiveArtifact(artifact);
  };

  return (
    <Flex className="h-full bg-background">
      {/* Chat Panel */}
      <Flex
        direction="column"
        className={activeArtifact ? 'w-[420px] shrink-0' : 'flex-1'}
      >
        {/* Header */}
        <Flex
          as="header"
          align="center"
          gap={3}
          className="shrink-0 border-b border-border bg-background px-4 py-3 lg:px-6"
        >
          <Link
            to={backTo}
            className="rounded-xl p-2 text-muted-foreground hover:bg-muted lg:hidden"
            data-test-id="chat-back"
          >
            <ArrowLeft size={20} />
          </Link>
          <Flex
            align="center"
            gap={2}
            className="flex-1"
          >
            <Flex
              align="center"
              justify="center"
              className="h-8 w-8 rounded-xl bg-muted"
            >
              <Sparkles
                size={16}
                className="text-primary"
              />
            </Flex>
            <div>
              <Text
                as="h1"
                typography="body-sm-bold"
              >
                A2A 비서
              </Text>
              <Text
                as="p"
                typography="body-xs-regular"
                className={isSending ? 'text-amber-500' : 'text-emerald-500'}
              >
                {isSending ? '응답 중...' : '온라인'}
              </Text>
            </div>
          </Flex>
          {headerExtra}
        </Flex>

        {/* Messages */}
        <div
          className="flex-1 overflow-y-auto px-4 py-6 lg:px-0"
          data-test-id="chat-messages"
        >
          <div
            className={`mx-auto w-full space-y-4 ${activeArtifact ? 'px-4' : 'max-w-3xl lg:px-6'}`}
          >
            {(() => {
              const segs = groupChatMessages(messages);
              return segs.map((seg, i) => {
                if (seg.kind === 'thinking') {
                  return (
                    <ThinkingBlock
                      key={`thinking-${seg.messages[0].id}`}
                      messages={seg.messages}
                      isLast={i === segs.length - 1}
                      isSending={isSending}
                    />
                  );
                }
                return (
                  <ChatMessageBubble
                    key={seg.message.id}
                    message={seg.message}
                    onArtifactClick={handleArtifactClick}
                  />
                );
              });
            })()}
            {isSending && !messages[messages.length - 1]?.isStatus && (
              <Flex
                align="start"
                gap={3}
              >
                <Flex
                  align="center"
                  justify="center"
                  className="h-7 w-7 shrink-0 rounded-full bg-muted"
                >
                  <Sparkles
                    size={14}
                    className="text-primary"
                  />
                </Flex>
                <Flex
                  align="center"
                  className="gap-1.5 pt-2"
                >
                  <div
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground"
                    style={{ animationDelay: '0ms' }}
                  />
                  <div
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground"
                    style={{ animationDelay: '150ms' }}
                  />
                  <div
                    className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground"
                    style={{ animationDelay: '300ms' }}
                  />
                </Flex>
              </Flex>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input */}
        <div className={`mx-auto w-full ${activeArtifact ? 'px-4' : 'max-w-3xl'}`}>
          <ChatInput
            onSend={onSend}
            onStop={onStop}
            disabled={disabled}
            isSending={isSending}
          />
        </div>
      </Flex>

      {/* Editor Panel (Canvas-style) */}
      <AnimatePresence>
        {activeArtifact && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: '100%', opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="flex min-w-0 flex-1 flex-col border-l border-border bg-background"
            data-test-id="artifact-editor-panel"
          >
            {/* Editor Header */}
            <Flex
              as="header"
              align="center"
              className="shrink-0 border-b border-border px-4 py-3"
            >
              <Text
                as="h2"
                typography="body-sm-bold"
                className="flex-1 truncate"
              >
                {activeArtifact.name ?? 'Untitled'}
              </Text>
              <button
                type="button"
                onClick={() => setActiveArtifact(null)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
                data-test-id="artifact-editor-close"
              >
                <X size={18} />
              </button>
            </Flex>

            {/* Editor Content */}
            <div className="flex-1 overflow-hidden">
              <ArtifactRenderer
                artifact={activeArtifact}
                onArtifactChange={setActiveArtifact}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Flex>
  );
}
