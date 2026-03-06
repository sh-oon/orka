'use client';

import { Chip, Flex, Text } from '@a2a/ui';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type AgentRecord, usePublicAgents } from '@/queries';
import { agentKeys } from '@/queries/use-agents';
import { useAuthStore } from '@/stores/auth';
import { type ActiveTask, ActiveTaskCard } from './_components/active-task-card';
import { AgentSquadBanner } from './_components/agent-squad-banner';
import { HomeComposer } from './_components/home-composer';
import { type SuggestedTask, SuggestedTaskCard } from './_components/suggested-task-card';

// ---------------------------------------------------------------------------
// TODO: replace with useSuspenseQuery
// ---------------------------------------------------------------------------

const mockActiveTasks: ActiveTask[] = [];

const mockSuggestedTasks: SuggestedTask[] = [
  {
    title: '여행 계획',
    icon: '✈️',
    description: '일정 & 예산 추천',
    prompt: '도쿄 2박3일 여행 계획 세워줘',
    gradient: 'bg-blue-50 dark:bg-blue-950/40',
  },
  {
    title: '블로그 작성',
    icon: '✏️',
    description: '문서 자동 생성',
    prompt: 'AI 트렌드에 대한 블로그 글 작성해줘',
    gradient: 'bg-amber-50 dark:bg-amber-950/40',
  },
  {
    title: '최신 뉴스',
    icon: '📰',
    description: '웹 검색 & 요약',
    prompt: '최근 테슬라 주가 동향 알려줘',
    gradient: 'bg-emerald-50 dark:bg-emerald-950/40',
  },
  {
    title: '코드 도움',
    icon: '💻',
    description: '개발 질문 답변',
    prompt: 'TypeScript 디자인 패턴 설명해줘',
    gradient: 'bg-violet-50 dark:bg-violet-950/40',
  },
  {
    title: '번역',
    icon: '🌐',
    description: '다국어 번역',
    prompt: '이 문장을 영어로 번역해줘',
    gradient: 'bg-rose-50 dark:bg-rose-950/40',
  },
  {
    title: '요약',
    icon: '📋',
    description: '긴 글 핵심 정리',
    prompt: '이 글의 핵심 내용을 요약해줘',
    gradient: 'bg-cyan-50 dark:bg-cyan-950/40',
  },
];

const quickPrompts = [
  { label: '여행 계획 세우기', icon: '✈️', prompt: '도쿄 2박3일 여행 계획 세워줘' },
  { label: '블로그 작성', icon: '✏️', prompt: 'AI 트렌드에 대한 블로그 글 작성해줘' },
  { label: '최신 뉴스 요약', icon: '📰', prompt: '최근 테슬라 주가 동향 알려줘' },
  { label: '코드 도움', icon: '💻', prompt: 'TypeScript 디자인 패턴 설명해줘' },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 6) return '늦은 밤이에요';
  if (hour < 12) return '좋은 아침이에요';
  if (hour < 18) return '좋은 오후예요';
  return '좋은 저녁이에요';
}

function getGreetingIcon(): string {
  const hour = new Date().getHours();
  if (hour < 6) return '🌙';
  if (hour < 12) return '☀️';
  if (hour < 18) return '🌤️';
  return '🌅';
}

const staggerContainer = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
} as const;

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 300, damping: 30 },
  },
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function HomePageClient({ initialAgents }: { initialAgents: AgentRecord[] }) {
  const queryClient = useQueryClient();

  // Seed the cache with server-fetched data
  queryClient.setQueryDefaults(agentKeys.public, { initialData: initialAgents });

  const user = useAuthStore((s) => s.user);
  const { data: agents } = usePublicAgents();
  const router = useRouter();
  const displayName = user?.name || user?.email?.split('@')[0] || '사용자';

  function handleQuickPrompt(prompt: string) {
    router.push(`/chat?q=${encodeURIComponent(prompt)}`);
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="flex min-h-[calc(100dvh-5rem)] flex-col"
    >
      {/* Top bar */}
      <motion.header
        variants={fadeUp}
        className="shrink-0 px-5"
        style={{ paddingTop: 'max(var(--sat), 1rem)' }}
      >
        <Flex
          align="center"
          justify="end"
        >
          <Link
            href="/profile"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-xs font-bold text-white shadow-md"
            data-test-id="home-avatar"
          >
            {displayName.slice(0, 1).toUpperCase()}
          </Link>
        </Flex>
      </motion.header>

      {/* Center hero -- greeting + composer + chips */}
      <motion.section
        variants={fadeUp}
        className="flex flex-1 flex-col items-center justify-center px-5 pb-4"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25, delay: 0.1 }}
          className="mb-2 text-4xl"
        >
          {getGreetingIcon()}
        </motion.div>
        <Text
          as="h1"
          typography="title-md-bold"
          className="mb-1 text-center"
        >
          {getGreeting()},
        </Text>
        <Text
          as="p"
          typography="body-md-regular"
          className="mb-8 text-center text-muted-foreground"
        >
          {displayName}님, 무엇을 도와드릴까요?
        </Text>

        {/* Chat composer */}
        <HomeComposer className="mb-4" />

        {/* Quick start chips */}
        <Flex
          gap={2}
          wrap="wrap"
          justify="center"
          className="max-w-lg"
        >
          {quickPrompts.map((qp, i) => (
            <motion.div
              key={qp.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.05 }}
            >
              <Chip
                size="sm"
                onSelect={() => handleQuickPrompt(qp.prompt)}
              >
                {qp.icon} {qp.label}
              </Chip>
            </motion.div>
          ))}
        </Flex>
      </motion.section>

      {/* Bottom content */}
      <div className="space-y-6 px-5 pb-6">
        {/* Active tasks */}
        {mockActiveTasks.length > 0 && (
          <motion.section variants={fadeUp}>
            <Flex
              align="center"
              justify="between"
              className="mb-3"
            >
              <Text
                as="h3"
                typography="body-md-bold"
              >
                진행 중인 작업
              </Text>
              <Link
                href="/activity"
                className="flex items-center gap-0.5 text-primary"
                data-test-id="home-view-all-tasks"
              >
                <Text
                  as="span"
                  typography="body-xs-medium"
                  className="text-primary"
                >
                  전체보기
                </Text>
              </Link>
            </Flex>
            <div className="space-y-3">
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
            className="mb-3"
          >
            이런 건 어떠세요?
          </Text>
          <div className="grid grid-cols-3 gap-2.5">
            {mockSuggestedTasks.map((task) => (
              <SuggestedTaskCard
                key={task.title}
                task={task}
              />
            ))}
          </div>
        </motion.section>

        {/* Agent banner */}
        <motion.section
          variants={fadeUp}
          className="pb-4"
        >
          <AgentSquadBanner
            agentCount={agents.length}
            avatarUrls={[]}
          />
        </motion.section>
      </div>
    </motion.div>
  );
}
