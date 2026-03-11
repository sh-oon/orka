import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Flex,
  Icon,
  motionPreset,
  presencePreset,
  Spinner,
  staggerContainer,
  staggerItemWithExit,
  Text,
  TextField,
  toast,
} from '@orka/ui';
import { debounce } from '@orka/utils';
import { createFileRoute } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'motion/react';
import { TaskListItem } from '@/features/activity/task-list-item';
import { getTaskPreview } from '@/features/activity/utils';
import { useDeleteTasks, useMyTasks } from '@/queries/use-tasks';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLayout } from '@/shared/ui/page-layout';
import { PageLoading } from '@/shared/ui/page-loading';

export const Route = createFileRoute('/_main/activity/')({
  component: ActivityPage,
});

function ActivityContent() {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useMyTasks();
  const deleteMutation = useDeleteTasks();
  const observerRef = useRef<HTMLDivElement>(null);
  const tasks = useMemo(() => data.pages.flatMap((page) => page.data), [data]);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [deleteTargetIds, setDeleteTargetIds] = useState<string[] | null>(null);

  const applyDebounce = useMemo(
    () => debounce((value: string) => setDebouncedQuery(value), 300),
    []
  );

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setSearchInput(e.target.value);
      applyDebounce(e.target.value);
    },
    [applyDebounce]
  );

  const filteredTasks = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return tasks;
    return tasks.filter((task) => getTaskPreview(task).toLowerCase().includes(q));
  }, [tasks, debouncedQuery]);

  const hasSelection = selectedIds.size > 0;

  useEffect(() => {
    setSelectedIds((prev) => {
      const visibleIds = new Set(filteredTasks.map((t) => t.id));
      const next = new Set([...prev].filter((id) => visibleIds.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [filteredTasks]);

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

  const toggleSelect = useCallback((id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(id);
      } else {
        next.delete(id);
      }
      return next;
    });
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (!deleteTargetIds) return;
    const ids = deleteTargetIds;
    deleteMutation.mutate(ids, {
      onSuccess: () => {
        setSelectedIds((prev) => {
          const next = new Set(prev);
          for (const id of ids) next.delete(id);
          return next;
        });
        setDeleteTargetIds(null);
        toast.success(`${ids.length}개 활동이 삭제되었습니다.`);
      },
      onError: () => {
        toast.error('삭제에 실패했습니다. 다시 시도해주세요.');
      },
    });
  }, [deleteTargetIds, deleteMutation]);

  const deleteCount = deleteTargetIds?.length ?? 0;

  if (tasks.length === 0) {
    return (
      <motion.div {...motionPreset.fadeUp}>
        <EmptyState
          icon={
            <div className="rounded-2xl bg-muted p-4">
              <Icon
                name="Clock"
                size={32}
                className="text-muted-foreground"
              />
            </div>
          }
          title="아직 활동 내역이 없습니다"
          description="에이전트에게 작업을 요청해보세요"
          className="py-20"
        />
      </motion.div>
    );
  }

  return (
    <>
      <Flex
        as={motion.div}
        direction="column"
        justify="between"
        align="end"
        gap={3}
        className="mb-3 w-full"
        data-test-id="activity-toolbar"
        {...motionPreset.fadeDown}
      >
        <TextField
          variant="filled"
          placeholder="검색"
          size="sm"
          value={searchInput}
          onChange={handleSearchChange}
          startIcon={
            <Icon
              name="Search"
              size={16}
            />
          }
          clearable
          stretch
          data-test-id="activity-search"
        />
        <AnimatePresence>
          {hasSelection && (
            <motion.div {...presencePreset.pop}>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setDeleteTargetIds([...selectedIds])}
                disabled={deleteMutation.isPending}
                data-test-id="activity-delete-btn"
              >
                <Icon
                  name="Trash2"
                  size={14}
                />
                {selectedIds.size}개 삭제
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </Flex>

      <AnimatePresence mode="wait">
        {filteredTasks.length === 0 ? (
          <motion.div
            key="empty"
            {...presencePreset.fade}
          >
            <Text
              as="p"
              typography="body-sm-regular"
              className="py-12 text-center text-muted-foreground"
            >
              검색 결과가 없습니다
            </Text>
          </motion.div>
        ) : (
          <motion.div
            key="list"
            className="divide-y divide-border"
            data-test-id="activity-list"
            variants={staggerContainer}
            initial="hidden"
            animate="show"
          >
            <AnimatePresence>
              {filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  variants={staggerItemWithExit}
                  layout
                  exit="exit"
                >
                  <TaskListItem
                    task={task}
                    selectable
                    selected={selectedIds.has(task.id)}
                    onSelectChange={(checked) => toggleSelect(task.id, checked)}
                    onDelete={() => setDeleteTargetIds([task.id])}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
            {isFetchingNextPage && (
              <div className="flex justify-center py-4">
                <Spinner size="sm" />
              </div>
            )}
            <div
              ref={observerRef}
              aria-hidden="true"
            />
          </motion.div>
        )}
      </AnimatePresence>

      <Dialog
        isOpen={deleteTargetIds !== null}
        onClose={() => setDeleteTargetIds(null)}
        size="sm"
      >
        <DialogHeader>
          <DialogTitle>
            {deleteCount === 1 ? '활동 삭제' : `${deleteCount}개 활동 삭제`}
          </DialogTitle>
          <DialogDescription>
            {deleteCount === 1
              ? '이 활동과 관련된 메시지, 결과물이 모두 삭제됩니다. 이 작업은 되돌릴 수 없습니다.'
              : '선택한 활동과 관련된 메시지, 결과물이 모두 삭제됩니다. 이 작업은 되돌릴 수 없습니다.'}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDeleteTargetIds(null)}
            data-test-id="activity-delete-cancel"
          >
            취소
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleConfirmDelete}
            disabled={deleteMutation.isPending}
            data-test-id="activity-delete-confirm"
          >
            {deleteMutation.isPending ? <Spinner size="sm" /> : '삭제'}
          </Button>
        </DialogFooter>
      </Dialog>
    </>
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
