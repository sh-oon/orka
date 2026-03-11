import { Suspense } from 'react';
import { Chip, Flex, staggerContainer, staggerItem, Text } from '@orka/ui';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { motion } from 'motion/react';
import { HomeComposer } from '@/features/home/home-composer';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { usePublicAgents } from '@/queries';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';
import { useAuthStore } from '@/stores/auth';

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

export const Route = createFileRoute('/_main/')({
  component: HomePage,
});

function HomeContent() {
  usePublicAgents();

  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();
  const { requireAuth } = useRequireAuth();
  const displayName = user?.name || user?.email?.split('@')[0] || '';

  function handleQuickPrompt(prompt: string) {
    const target = `/chat?q=${encodeURIComponent(prompt)}`;
    if (!requireAuth(target)) return;
    navigate({ to: '/chat', search: { q: prompt } });
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="show"
      className="flex min-h-full flex-col"
    >
      {/* Top bar — mobile only */}
      <motion.header
        variants={staggerItem}
        className="shrink-0 px-5 pt-4 lg:hidden"
      >
        <Flex
          align="center"
          justify="end"
        >
          <Link
            to={user ? '/profile' : '/login'}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-xs font-bold text-white shadow-md"
            data-test-id="home-avatar"
          >
            {displayName ? displayName.slice(0, 1).toUpperCase() : '?'}
          </Link>
        </Flex>
      </motion.header>

      {/* Center hero -- greeting + composer + chips */}
      <motion.section
        variants={staggerItem}
        className="flex flex-1 flex-col items-center justify-center px-5 pb-4 lg:px-10"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25, delay: 0.1 }}
          className="mb-2 text-4xl lg:text-5xl"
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
          {displayName ? `${displayName}님, 무엇을 도와드릴까요?` : '무엇을 도와드릴까요?'}
        </Text>

        {/* Chat composer */}
        <HomeComposer className="mb-4" />

        {/* Quick start chips */}
        <Flex
          gap={2}
          wrap="wrap"
          justify="start"
          className="max-w-lg lg:max-w-xl"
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
    </motion.div>
  );
}

function HomePage() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <HomeContent />
      </Suspense>
    </ErrorBoundary>
  );
}
