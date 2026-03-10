import { Suspense } from 'react';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';
import { TaskDetailContent } from './_components/task-detail-content';

export async function generateStaticParams() {
  return [{ id: '_' }];
}

export default async function TaskDetailRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <TaskDetailContent id={id} />
      </Suspense>
    </ErrorBoundary>
  );
}
