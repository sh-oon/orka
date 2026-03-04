import { useState } from 'react';
import { Search } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { usePublicAgents } from '@/queries';
import { AgentStoreCard } from '../components/agent-store-card';

export function StorePage() {
  const { data: agents } = usePublicAgents();
  const [search, setSearch] = useState('');

  const filtered = agents.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      className="px-6"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 3rem)' }}
    >
      <h1
        className="mb-2 text-2xl font-bold text-foreground"
        data-test-id="store-title"
      >
        에이전트 스토어
      </h1>
      <p className="mb-6 text-sm text-muted-foreground">원하는 에이전트를 찾아 팀에 추가하세요</p>

      {/* Search */}
      <div className="group relative mb-6">
        <input
          type="text"
          placeholder="에이전트 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-2xl border-none bg-muted py-3.5 pl-11 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40"
          data-test-id="store-search"
        />
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary"
          size={18}
        />
      </div>

      {/* Agent grid */}
      {filtered.length === 0 ? (
        <div
          className="flex flex-col items-center py-20 text-center"
          data-test-id="store-empty"
        >
          <p className="text-sm text-muted-foreground">
            {search ? '검색 결과가 없습니다' : '등록된 에이전트가 없습니다'}
          </p>
        </div>
      ) : (
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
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
        </div>
      )}
    </div>
  );
}
