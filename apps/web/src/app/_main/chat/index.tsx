import { Suspense, useEffect, useRef } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { ChatView } from '@/features/chat/chat-view';
import { useChat } from '@/features/chat/use-chat';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';

const chatSearchSchema = z.object({
  q: z.string().optional(),
});

export const Route = createFileRoute('/_main/chat/')({
  validateSearch: chatSearchSchema,
  component: ChatRoute,
});

function ChatContent() {
  const { q: initialQuery } = Route.useSearch();
  const { messages, isSending, agentId, handleSend, handleStop } = useChat();
  const autoSentRef = useRef(false);

  // Auto-send from ?q= search param
  useEffect(() => {
    if (initialQuery && agentId && !autoSentRef.current) {
      autoSentRef.current = true;
      window.history.replaceState(null, '', '/chat');
      handleSend(initialQuery);
    }
  }, [initialQuery, agentId, handleSend]);

  return (
    <ChatView
      messages={messages}
      isSending={isSending}
      disabled={!agentId}
      onSend={handleSend}
      onStop={handleStop}
    />
  );
}

function ChatRoute() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <ChatContent />
      </Suspense>
    </ErrorBoundary>
  );
}
