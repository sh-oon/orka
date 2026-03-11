import { Suspense } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { TaskDetailContent } from '@/features/activity/task-detail-content';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';

export const Route = createFileRoute('/_main/activity/$id')({
  component: TaskDetailPage,
});

function TaskDetailPage() {
  const { id } = Route.useParams();

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <TaskDetailContent id={id} />
      </Suspense>
    </ErrorBoundary>
  );
}
