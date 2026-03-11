import { Suspense, useState } from 'react';
import { EmptyState, Grid, Input, Text } from '@orka/ui';
import { createFileRoute } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { AgentStoreCard } from '@/features/store/agent-store-card';
import { usePublicAgents } from '@/queries';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLayout } from '@/shared/ui/page-layout';
import { PageLoading } from '@/shared/ui/page-loading';

export const Route = createFileRoute('/_main/store/')({
  component: StorePage,
});

function StoreContent() {
  const { data: agents } = usePublicAgents();
  const [search, setSearch] = useState('');

  const filtered = agents.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      {/* Search */}
      <div className="group relative mb-6">
        <Input
          variant="filled"
          type="text"
          placeholder="에이전트 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          startAdornment={
            <Search
              size={18}
              className="text-muted-foreground group-focus-within:text-primary"
            />
          }
          className="rounded-2xl"
          data-test-id="store-search"
        />
      </div>

      {/* Agent grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title={search ? '검색 결과가 없습니다' : '등록된 에이전트가 없습니다'}
          className="py-20"
        />
      ) : (
        <Grid
          columns={1}
          gap={4}
          className="sm:grid-cols-2 lg:grid-cols-3"
          data-test-id="store-grid"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((agent, index) => (
              <AgentStoreCard
                key={agent.id}
                agent={agent}
                index={index}
              />
            ))}
          </AnimatePresence>
        </Grid>
      )}
    </>
  );
}

function StorePage() {
  return (
    <PageLayout>
      <Text
        as="h1"
        typography="title-lg-bold"
        className="mb-2"
        data-test-id="store-title"
      >
        에이전트 스토어
      </Text>
      <Text
        as="p"
        typography="body-sm-regular"
        className="mb-6 text-muted-foreground"
      >
        원하는 에이전트를 찾아 팀에 추가하세요
      </Text>

      <ErrorBoundary>
        <Suspense fallback={<PageLoading />}>
          <StoreContent />
        </Suspense>
      </ErrorBoundary>
    </PageLayout>
  );
}
