import { Suspense } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { ChatView } from '@/features/chat/chat-view';
import { useChat } from '@/features/chat/use-chat';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';

export const Route = createFileRoute('/_main/chat/$id')({
  component: ChatResumeRoute,
});

function ChatResumeContent() {
  const { id } = Route.useParams();
  const { messages, isSending, isLoadingHistory, agentId, handleSend } = useChat({
    resumeTaskId: id,
  });

  return (
    <ChatView
      messages={messages}
      isSending={isSending}
      disabled={isSending || isLoadingHistory || !agentId}
      onSend={handleSend}
      backTo="/activity"
    />
  );
}

function ChatResumeRoute() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <ChatResumeContent />
      </Suspense>
    </ErrorBoundary>
  );
}
