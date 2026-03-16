import { Suspense } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { AgentDetailContent } from '@/features/store/agent-detail-content';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';

export const Route = createFileRoute('/_main/store/$id')({
  component: AgentDetailPage,
});

function AgentDetailPage() {
  const { id } = Route.useParams();

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <AgentDetailContent id={id} />
      </Suspense>
    </ErrorBoundary>
  );
}
