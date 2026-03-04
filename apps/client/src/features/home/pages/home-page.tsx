import { type FormEvent, useState } from 'react';
import { Search, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { Link, useNavigate } from 'react-router-dom';
import { usePublicAgents } from '@/queries';
import { useAuthStore } from '@/stores/auth';
import { type ActiveTask, ActiveTaskCard } from '../components/active-task-card';
import { AgentSquadBanner } from '../components/agent-squad-banner';
import { type SuggestedTask, SuggestedTaskCard } from '../components/suggested-task-card';

// ---------------------------------------------------------------------------
// TODO: 실제 API 연동 시 useSuspenseQuery로 교체
// ---------------------------------------------------------------------------

const mockActiveTasks: ActiveTask[] = [];

const mockSuggestedTasks: SuggestedTask[] = [
  {
    title: '여행 계획',
    icon: '✈️',
    description: '일정 & 예산 추천',
    prompt: '도쿄 2박3일 여행 계획 세워줘',
  },
  {
    title: '블로그 작성',
    icon: '📝',
    description: '문서 자동 생성',
    prompt: 'AI 트렌드에 대한 블로그 글 작성해줘',
  },
  {
    title: '최신 뉴스',
    icon: '📰',
    description: '웹 검색 & 요약',
    prompt: '최근 테슬라 주가 동향 알려줘',
  },
  {
    title: '코드 도움',
    icon: '💻',
    description: '개발 질문 답변',
    prompt: 'TypeScript 디자인 패턴 설명해줘',
  },
];

const staggerContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08 },
  },
} as const;

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 300, damping: 30 },
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function HomePage() {
  const user = useAuthStore((s) => s.user);
  const { data: agents } = usePublicAgents();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const displayName = user?.name || user?.email?.split('@')[0] || '사용자';

  function handleSearchSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = searchText.trim();
    if (!trimmed) return;
    navigate(`/chat?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <motion.header
        variants={fadeUp}
        className="shrink-0 bg-white px-6 pb-6"
        style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 3rem)' }}
      >
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-sm font-medium text-muted-foreground">
              안녕하세요, {displayName}님!
            </h2>
            <h1 className="flex items-center text-2xl font-bold text-foreground">
              무엇을 도와드릴까요?
              <Sparkles
                className="ml-2 text-primary"
                size={20}
              />
            </h1>
          </div>
          <Link
            to="/profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-gradient-start to-gradient-end font-bold text-white shadow-lg"
            data-test-id="home-avatar"
          >
            {displayName.slice(0, 2).toUpperCase()}
          </Link>
        </div>

        {/* Search bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="group relative"
        >
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="비서에게 명령을 내려보세요..."
            className="w-full rounded-2xl border-none bg-muted py-4 pl-12 pr-4 text-foreground transition-all placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40"
            data-test-id="home-search"
          />
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary"
            size={20}
          />
        </form>
      </motion.header>

      {/* Content */}
      <div className="space-y-8 px-6">
        {/* Active tasks */}
        {mockActiveTasks.length > 0 && (
          <motion.section variants={fadeUp}>
            <div className="mb-4 flex items-center justify-between pt-4">
              <h3 className="font-bold text-foreground">진행 중인 작업</h3>
              <Link
                to="/activity"
                className="flex items-center text-xs font-bold text-primary"
                data-test-id="home-view-all-tasks"
              >
                전체보기
              </Link>
            </div>
            <div className="space-y-4">
              {mockActiveTasks.map((task, index) => (
                <ActiveTaskCard
                  key={task.id}
                  task={task}
                  index={index}
                />
              ))}
            </div>
          </motion.section>
        )}

        {/* Suggested tasks */}
        <motion.section variants={fadeUp}>
          <h3 className="mb-4 font-bold text-foreground">추천 작업</h3>
          <div className="scrollbar-hide flex space-x-4 overflow-x-auto pb-4">
            {mockSuggestedTasks.map((task) => (
              <SuggestedTaskCard
                key={task.title}
                task={task}
              />
            ))}
          </div>
        </motion.section>

        {/* Agent squad */}
        <motion.div variants={fadeUp}>
          <AgentSquadBanner
            agentCount={agents.length}
            completedToday={0}
            avatarUrls={[]}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
