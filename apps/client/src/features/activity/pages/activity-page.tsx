import { Suspense } from 'react';
import { EmptyState, Text } from '@a2a/ui';
import { Clock } from 'lucide-react';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';
import { TaskListItem } from '../components/task-list-item';

// ---------------------------------------------------------------------------
// TODO: 실제 API가 전체 task 목록을 지원하면 useSuspenseQuery로 교체
// 현재는 에이전트별로만 조회 가능하므로 빈 상태로 시작
// ---------------------------------------------------------------------------

function ActivityContent() {
  // const { data: tasks } = useMyTasks();
  const tasks: never[] = [];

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
          key={task}
          task={task}
          index={index}
        />
      ))}
    </div>
  );
}

export function ActivityPage() {
  return (
    <div
      className="px-6"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 3rem)' }}
    >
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
    </div>
  );
}
