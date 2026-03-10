import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Badge, Button, Input, Spinner } from '@orka/ui';
import { debounce } from '@orka/utils';
import { Link } from 'react-router-dom';
import { useInfiniteAgents } from '@/queries';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/shared/ui/card';

export function AgentsPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const applySearch = useMemo(
    () => debounce((value: string) => setDebouncedSearch(value), 300),
    []
  );

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setSearch(value);
      applySearch(value.trim());
    },
    [applySearch]
  );

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteAgents(
    debouncedSearch || undefined
  );

  const agents = useMemo(() => data.pages.flatMap((page) => page.items), [data.pages]);

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: '200px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  return (
    <section aria-label="Agents list">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Agents</h1>
        <Input
          value={search}
          onChange={handleSearchChange}
          placeholder="Search agents..."
          className="max-w-xs"
          data-test-id="agents-search"
        />
      </div>

      {agents.length === 0 ? (
        <div
          className="mt-8 rounded-md border border-dashed border-gray-300 px-6 py-16 text-center"
          data-test-id="agents-empty"
        >
          <p className="text-gray-500">
            {debouncedSearch
              ? `"${debouncedSearch}"에 대한 검색 결과가 없습니다.`
              : '등록된 에이전트가 없습니다. 서버에 핸들러를 추가하면 자동으로 생성됩니다.'}
          </p>
        </div>
      ) : (
        <ul
          className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          data-test-id="agents-grid"
        >
          {agents.map((agent) => (
            <li key={agent.id}>
              <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
                <Link
                  to={`/dashboard/agents/${agent.id}`}
                  className="block"
                >
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle>{agent.name}</CardTitle>
                      <Badge variant="secondary">v{agent.version}</Badge>
                    </div>
                    <CardDescription className="line-clamp-2">{agent.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1">
                    <div className="flex flex-wrap gap-1">
                      {agent.skills.map((skill) => (
                        <Badge
                          key={skill.id}
                          variant="default"
                        >
                          {skill.name}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Link>

                <CardFooter className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    {agent.capabilities.streaming && (
                      <span title="Streaming supported">Streaming</span>
                    )}
                    {agent.capabilities.pushNotifications && (
                      <span title="Push notifications supported">Push</span>
                    )}
                    <span>{new Date(agent.createdAt).toLocaleDateString()}</span>
                  </div>
                  <Link
                    to={`/dashboard/agents/${agent.id}/conversation`}
                    tabIndex={-1}
                  >
                    <Button
                      size="sm"
                      data-test-id={`agents-chat-${agent.id}`}
                    >
                      Chat
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </li>
          ))}
        </ul>
      )}

      <div
        ref={sentinelRef}
        className="flex justify-center py-8"
        data-test-id="agents-load-more"
      >
        {isFetchingNextPage && <Spinner size="md" />}
      </div>
    </section>
  );
}
