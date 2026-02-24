import { Suspense } from 'react';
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
      <div
        className="flex flex-col items-center justify-center px-6 py-20 text-center"
        data-test-id="activity-empty"
      >
        <div className="mb-4 rounded-2xl bg-slate-100 p-4">
          <Clock
            size={32}
            className="text-slate-400"
          />
        </div>
        <p className="text-sm font-medium text-slate-600">아직 활동 내역이 없습니다</p>
        <p className="mt-1 text-xs text-slate-400">에이전트에게 작업을 요청해보세요</p>
      </div>
    );
  }

  return (
    <div
      className="space-y-3"
      data-test-id="activity-list"
    >
      {tasks.map((task) => (
        <TaskListItem
          key={task}
          task={task}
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
      <h1
        className="mb-6 text-2xl font-bold text-slate-900"
        data-test-id="activity-title"
      >
        활동
      </h1>

      <ErrorBoundary>
        <Suspense fallback={<PageLoading />}>
          <ActivityContent />
        </Suspense>
      </ErrorBoundary>
    </div>
  );
}
