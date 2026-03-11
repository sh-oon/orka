import { Suspense, useCallback, useEffect, useRef } from 'react';
import { EmptyState, Spinner, Text } from '@orka/ui';
import { createFileRoute } from '@tanstack/react-router';
import { Clock } from 'lucide-react';
import { TaskListItem } from '@/features/activity/task-list-item';
import { useMyTasks } from '@/queries/use-tasks';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLayout } from '@/shared/ui/page-layout';
import { PageLoading } from '@/shared/ui/page-loading';

export const Route = createFileRoute('/_main/activity/')({
  component: ActivityPage,
});

function ActivityContent() {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useMyTasks();
  const observerRef = useRef<HTMLDivElement>(null);
  const tasks = data.pages.flatMap((page) => page.data);

  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  useEffect(() => {
    const el = observerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(handleObserver, { threshold: 0.1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [handleObserver]);

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={
          <div className="rounded-2xl bg-muted p-4">
            <Clock
              size={32}
              className="text-muted-foreground"
            />
          </div>
        }
        title="아직 활동 내역이 없습니다"
        description="에이전트에게 작업을 요청해보세요"
        className="py-20"
      />
    );
  }

  return (
    <div
      className="space-y-3"
      data-test-id="activity-list"
    >
      {tasks.map((task, index) => (
        <TaskListItem
          key={task.id}
          task={task}
          index={index}
        />
      ))}
      {isFetchingNextPage && (
        <div className="flex justify-center py-4">
          <Spinner size="sm" />
        </div>
      )}
      <div
        ref={observerRef}
        aria-hidden="true"
      />
    </div>
  );
}

function ActivityPage() {
  return (
    <PageLayout>
      <Text
        as="h1"
        typography="title-lg-bold"
        className="mb-6"
        data-test-id="activity-title"
      >
        활동
      </Text>

      <ErrorBoundary>
        <Suspense fallback={<PageLoading />}>
          <ActivityContent />
        </Suspense>
      </ErrorBoundary>
    </PageLayout>
  );
}
