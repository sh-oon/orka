'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { Part } from '@orka/types';
import { Flex, Text } from '@orka/ui';
import { ArrowLeft, Check, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { API_URL } from '@/lib/api-client';
import { useAgents } from '@/queries';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';
import { ChatInput } from './_components/chat-input';
import { type ChatMessage, ChatMessageBubble } from './_components/chat-message-bubble';

// ---------------------------------------------------------------------------
// SSE parser
// ---------------------------------------------------------------------------

interface SSEEvent {
  event: string;
  data: string;
}

function parseSSEChunk(buffer: string): { events: SSEEvent[]; remaining: string } {
  const events: SSEEvent[] = [];
  const blocks = buffer.split('\n\n');
  const remaining = blocks.pop() ?? '';

  for (const block of blocks) {
    if (!block.trim()) continue;
    let event = 'message';
    let data = '';
    for (const line of block.split('\n')) {
      if (line.startsWith('event: ')) event = line.slice(7);
      else if (line.startsWith('data: ')) data = line.slice(6);
    }
    if (data) events.push({ event, data });
  }

  return { events, remaining };
}

// ---------------------------------------------------------------------------
// ThinkingBlock — collapsible status message group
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
// ChatPage
// ---------------------------------------------------------------------------

function ChatContent() {
  const { data: agents } = useAgents();
  const { requireAuth } = useRequireAuth();
  const searchParams = useSearchParams();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'agent',
      text: '안녕하세요! 무엇을 도와드릴까요? 원하는 작업을 자유롭게 말씀해주세요.',
      timestamp: new Date().toISOString(),
    },
  ]);
  const [taskId, setTaskId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const autoSentRef = useRef(false);
  const isSendingRef = useRef(false);
  const taskIdRef = useRef<string | null>(null);

  // Keep refs in sync with state
  useEffect(() => {
    isSendingRef.current = isSending;
  }, [isSending]);

  useEffect(() => {
    taskIdRef.current = taskId;
  }, [taskId]);

  // Find orchestrator agent
  const orchestrator = agents?.find((a) => a.skills.some((s) => s.tags.includes('orchestrator')));
  const agentId = orchestrator?.id;

  // Auto-scroll
  // biome-ignore lint/correctness/useExhaustiveDependencies: messages.length triggers scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // SSE event handler
  const handleSSEEvent = useCallback((event: SSEEvent) => {
    try {
      const data = JSON.parse(event.data);

      switch (event.event) {
        case 'task:init':
          setTaskId(data.id);
          break;

        case 'task:message':
          if (data.role === 'agent') {
            const textPart = (data.parts as Part[]).find((p) => p.type === 'text');
            if (textPart && textPart.type === 'text') {
              const meta = data.metadata as Record<string, unknown> | undefined;
              setMessages((prev) => [
                ...prev,
                {
                  id: `agent-${Date.now()}-${Math.random()}`,
                  role: 'agent',
                  text: textPart.text,
                  timestamp: new Date().toISOString(),
                  isStatus: meta?.type === 'status',
                  statusStep: meta?.step as string | undefined,
                  statusPhase: meta?.phase as 'start' | 'end' | undefined,
                },
              ]);
            }
          }
          break;

        case 'task:status':
          if (data.final) {
            setIsSending(false);
          }
          break;

        case 'done':
          setIsSending(false);
          break;
      }
    } catch {
      // ignore
    }
  }, []);

  // Send message
  const handleSend = useCallback(
    async (text: string) => {
      if (!text.trim() || isSendingRef.current || !agentId) return;
      if (!requireAuth()) return;

      setMessages((prev) => [
        ...prev,
        {
          id: `user-${Date.now()}`,
          role: 'user',
          text,
          timestamp: new Date().toISOString(),
        },
      ]);
      setIsSending(true);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch(`${API_URL}/conversations/${agentId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ message: text, taskId: taskIdRef.current ?? undefined }),
          signal: controller.signal,
        });

        if (!res.ok || !res.body) {
          if (res.status === 403) {
            const errorBody = await res.json().catch(() => ({}));
            const errorMessage =
              (errorBody as { message?: string }).message ??
              '사용 한도를 초과했습니다. 플랜을 업그레이드해주세요.';
            setMessages((prev) => [
              ...prev,
              {
                id: `limit-${Date.now()}`,
                role: 'agent',
                text: errorMessage,
                timestamp: new Date().toISOString(),
              },
            ]);
          }
          setIsSending(false);
          return;
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const { events, remaining } = parseSSEChunk(buffer);
          buffer = remaining;

          for (const evt of events) {
            handleSSEEvent(evt);
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        setMessages((prev) => [
          ...prev,
          {
            id: `error-${Date.now()}`,
            role: 'agent',
            text: '죄송합니다. 요청 처리 중 오류가 발생했습니다.',
            timestamp: new Date().toISOString(),
          },
        ]);
      } finally {
        setIsSending(false);
        abortRef.current = null;
      }
    },
    [agentId, handleSSEEvent, requireAuth]
  );

  // Auto-send from ?q= query param
  const initialQuery = searchParams.get('q');
  useEffect(() => {
    if (initialQuery && agentId && !autoSentRef.current) {
      autoSentRef.current = true;
      // Clear the query param via replaceState (no full navigation)
      window.history.replaceState(null, '', '/chat');
      handleSend(initialQuery);
    }
  }, [initialQuery, agentId, handleSend]);

  // Cleanup
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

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
          href="/"
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
          data-test-id="chat-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <Flex
          align="center"
          gap={2}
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
      </Flex>

      {/* Messages */}
      <div
        className="flex-1 space-y-4 overflow-y-auto px-4 py-6"
        data-test-id="chat-messages"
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

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        disabled={isSending || !agentId}
      />
    </Flex>
  );
}

export default function ChatRoute() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <ChatContent />
      </Suspense>
    </ErrorBoundary>
  );
}
