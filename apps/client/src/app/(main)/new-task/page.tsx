'use client';

import { type FormEvent, useState } from 'react';
import { Button, Flex, Text, Textarea } from '@a2a/ui';
import { ArrowLeft, Send } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

const staggerContainer = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.1 },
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

export default function NewTaskRoute() {
  const router = useRouter();
  const [prompt, setPrompt] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    router.push(`/chat?q=${encodeURIComponent(prompt.trim())}`);
  }

  return (
    <motion.div
      className="flex min-h-screen flex-col bg-white dark:bg-gray-950"
      style={{ paddingTop: 'var(--sat)' }}
      variants={staggerContainer}
      initial="hidden"
      animate="show"
    >
      {/* Header */}
      <motion.header
        variants={fadeUp}
        className="flex items-center gap-3 px-4 py-3"
      >
        <Link
          href="/"
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
          data-test-id="new-task-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <Text
          as="h1"
          typography="body-sm-bold"
        >
          새 작업 요청
        </Text>
      </motion.header>

      <Flex
        direction="column"
        justify="center"
        className="flex-1 px-6"
      >
        <motion.div variants={fadeUp}>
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
          variants={fadeUp}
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
