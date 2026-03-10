import { Suspense } from 'react';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';
import { AgentDetailContent } from './_components/agent-detail-content';

export async function generateStaticParams() {
  return [{ id: '_' }];
}

export default async function AgentDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <AgentDetailContent id={id} />
      </Suspense>
    </ErrorBoundary>
  );
}
