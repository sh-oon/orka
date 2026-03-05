import { type FormEvent, useState } from 'react';
import { Flex, Input, Text } from '@a2a/ui';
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
        className="shrink-0 bg-white px-6 pb-6 dark:bg-gray-950"
        style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 3rem)' }}
      >
        <Flex
          align="start"
          justify="between"
          className="mb-4"
        >
          <div>
            <Text
              as="h2"
              typography="body-sm-medium"
              className="text-muted-foreground"
            >
              안녕하세요, {displayName}님!
            </Text>
            <Text
              as="h1"
              typography="title-lg-bold"
              className="flex items-center"
            >
              무엇을 도와드릴까요?
              <Sparkles
                className="ml-2 text-primary"
                size={20}
              />
            </Text>
          </div>
          <Link
            to="/profile"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-tr from-gradient-start to-gradient-end font-bold text-white shadow-lg"
            data-test-id="home-avatar"
          >
            {displayName.slice(0, 2).toUpperCase()}
          </Link>
        </Flex>

        {/* Search bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="group relative"
        >
          <Input
            variant="filled"
            size="lg"
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="비서에게 명령을 내려보세요..."
            startAdornment={
              <Search
                size={20}
                className="text-muted-foreground group-focus-within:text-primary"
              />
            }
            className="rounded-2xl"
            data-test-id="home-search"
          />
        </form>
      </motion.header>

      {/* Content */}
      <div className="space-y-8 px-6">
        {/* Active tasks */}
        {mockActiveTasks.length > 0 && (
          <motion.section variants={fadeUp}>
            <Flex
              align="center"
              justify="between"
              className="mb-4 pt-4"
            >
              <Text
                as="h3"
                typography="body-md-bold"
              >
                진행 중인 작업
              </Text>
              <Link
                to="/activity"
                className="flex items-center"
                data-test-id="home-view-all-tasks"
              >
                <Text
                  as="span"
                  typography="body-xs-bold"
                  className="text-primary"
                >
                  전체보기
                </Text>
              </Link>
            </Flex>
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
          <Text
            as="h3"
            typography="body-md-bold"
            className="mb-4"
          >
            추천 작업
          </Text>
          <Flex
            gap={4}
            className="scrollbar-hide overflow-x-auto pb-4"
          >
            {mockSuggestedTasks.map((task) => (
              <SuggestedTaskCard
                key={task.title}
                task={task}
              />
            ))}
          </Flex>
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
