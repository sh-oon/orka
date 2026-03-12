import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  EmptyState,
  Icon,
  motionPreset,
  Spinner,
  staggeredFadeUp,
  TabContent,
  TabList,
  Tabs,
  TabTrigger,
  Text,
  TextField,
} from '@orka/ui';
import { debounce } from '@orka/utils';
import { createFileRoute } from '@tanstack/react-router';
import { AnimatePresence, motion } from 'motion/react';
import { ArtifactListItem } from '@/features/activity/artifact-list-item';
import { SessionListItem } from '@/features/activity/session-list-item';
import { UsageSummaryCard } from '@/features/activity/usage-summary-card';
import { useSessions, useUserArtifacts } from '@/queries/use-tasks';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLayout } from '@/shared/ui/page-layout';
import { PageLoading } from '@/shared/ui/page-loading';

export const Route = createFileRoute('/_main/activity/')({
  component: ActivityPage,
});

// ── Sessions Tab ──

function SessionsContent() {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useSessions();
  const observerRef = useRef<HTMLDivElement>(null);
  const sessions = useMemo(() => data.pages.flatMap((page) => page.data), [data]);

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');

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

  const filteredSessions = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter((s) => s.preview.toLowerCase().includes(q));
  }, [sessions, debouncedQuery]);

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

  if (sessions.length === 0) {
    return (
      <motion.div {...motionPreset.fadeUp}>
        <EmptyState
          icon={
            <div className="rounded-2xl bg-muted p-4">
              <Icon
                name="MessageSquare"
                size={32}
                className="text-muted-foreground"
              />
            </div>
          }
          title="아직 대화 내역이 없습니다"
          description="에이전트에게 작업을 요청해보세요"
          className="py-20"
        />
      </motion.div>
    );
  }

  return (
    <>
      <motion.div
        {...motionPreset.fadeDown}
        className="mb-3"
      >
        <TextField
          variant="filled"
          placeholder="대화 검색"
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
          data-test-id="session-search"
        />
      </motion.div>

      <AnimatePresence mode="wait">
        {filteredSessions.length === 0 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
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
            className="space-y-1"
            data-test-id="session-list"
          >
            <AnimatePresence>
              {filteredSessions.map((session, index) => (
                <motion.div
                  key={session.sessionId}
                  {...staggeredFadeUp(index)}
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
                  layout
                >
                  <SessionListItem session={session} />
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
    </>
  );
}

// ── Artifacts Tab ──

function ArtifactsContent() {
  const { data, hasNextPage, fetchNextPage, isFetchingNextPage } = useUserArtifacts();
  const observerRef = useRef<HTMLDivElement>(null);
  const artifacts = useMemo(() => data.pages.flatMap((page) => page.data), [data]);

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

  if (artifacts.length === 0) {
    return (
      <motion.div {...motionPreset.fadeUp}>
        <EmptyState
          icon={
            <div className="rounded-2xl bg-muted p-4">
              <Icon
                name="FileText"
                size={32}
                className="text-muted-foreground"
              />
            </div>
          }
          title="아직 생성된 파일이 없습니다"
          description="보고서, 프레젠테이션, 스프레드시트 등을 만들어보세요"
          className="py-20"
        />
      </motion.div>
    );
  }

  return (
    <motion.div
      className="space-y-1"
      data-test-id="artifact-list"
    >
      <AnimatePresence>
        {artifacts.map((artifact, index) => (
          <motion.div
            key={artifact.id}
            {...staggeredFadeUp(index)}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }}
            layout
          >
            <ArtifactListItem artifact={artifact} />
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
  );
}

// ── Activity Page ──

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

      <UsageSummaryCard />

      <Tabs defaultValue="sessions">
        <TabList className="mb-4">
          <TabTrigger value="sessions">대화</TabTrigger>
          <TabTrigger value="artifacts">파일</TabTrigger>
        </TabList>

        <TabContent value="sessions">
          <ErrorBoundary>
            <Suspense fallback={<PageLoading />}>
              <SessionsContent />
            </Suspense>
          </ErrorBoundary>
        </TabContent>

        <TabContent value="artifacts">
          <ErrorBoundary>
            <Suspense fallback={<PageLoading />}>
              <ArtifactsContent />
            </Suspense>
          </ErrorBoundary>
        </TabContent>
      </Tabs>
    </PageLayout>
  );
}
