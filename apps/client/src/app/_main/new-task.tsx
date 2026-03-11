import { type FormEvent, useState } from 'react';
import { Button, Flex, staggerContainer, staggerItem, Text, Textarea } from '@orka/ui';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { Send } from 'lucide-react';
import { motion } from 'motion/react';
import { useRequireAuth } from '@/hooks/use-require-auth';
import { PageHeader } from '@/shared/ui/page-header';

export const Route = createFileRoute('/_main/new-task')({
  component: NewTaskPage,
});

function NewTaskPage() {
  const navigate = useNavigate();
  const { requireAuth } = useRequireAuth();
  const [prompt, setPrompt] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    const target = `/chat?q=${encodeURIComponent(prompt.trim())}`;
    if (!requireAuth(target)) return;
    navigate({ to: '/chat', search: { q: prompt.trim() } });
  }

  return (
    <motion.div
      className="flex min-h-full flex-col bg-white dark:bg-gray-950"
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <motion.header variants={staggerItem}>
        <PageHeader
          title="새 작업 요청"
          backHref="/"
          className="px-4 py-3"
          data-test-id="new-task-header"
        />
      </motion.header>

      <Flex
        direction="column"
        justify="center"
        className="flex-1 px-6"
      >
        <motion.div variants={staggerItem}>
          <Text
            as="h2"
            typography="title-lg-bold"
            align="center"
            className="mb-2"
          >
            무엇을 도와드릴까요?
          </Text>
          <Text
            as="p"
            typography="body-sm-regular"
            align="center"
            className="mb-8 text-muted-foreground"
          >
            에이전트에게 요청할 작업을 입력하세요
          </Text>
        </motion.div>

        <motion.form
          variants={staggerItem}
          onSubmit={handleSubmit}
          className="space-y-4"
          data-test-id="new-task-form"
        >
          <Textarea
            variant="filled"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="예: 제주도 3박 4일 가족 여행 일정 짜줘"
            rows={4}
            className="rounded-2xl"
            data-test-id="new-task-prompt"
          />
          <Button
            type="submit"
            disabled={!prompt.trim()}
            variant="primary"
            size="lg"
            rounded="full"
            className="w-full"
            data-test-id="new-task-submit"
          >
            <Send size={16} />
            작업 요청하기
          </Button>
        </motion.form>
      </Flex>
    </motion.div>
  );
}
