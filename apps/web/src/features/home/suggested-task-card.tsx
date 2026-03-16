import { motionPreset, Text } from '@orka/ui';
import { useNavigate } from '@tanstack/react-router';
import { motion } from 'motion/react';

export interface SuggestedTask {
  title: string;
  icon: string;
  description: string;
  prompt: string;
  gradient: string;
}

export function SuggestedTaskCard({ task }: { task: SuggestedTask }) {
  const navigate = useNavigate();

  return (
    <motion.button
      type="button"
      onClick={() => navigate({ to: '/chat', search: { q: task.prompt } })}
      className="group flex cursor-pointer flex-col items-start rounded-2xl border border-border bg-background p-4 text-left transition-all hover:border-primary/20 hover:shadow-md active:scale-[0.97]"
      {...motionPreset.tap}
      data-test-id={`suggested-task-${task.title}`}
    >
      <div
        className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl text-xl ${task.gradient}`}
      >
        {task.icon}
      </div>
      <Text
        as="p"
        typography="body-sm-bold"
        className="mb-0.5"
      >
        {task.title}
      </Text>
      <Text
        as="p"
        typography="body-xs-regular"
        className="text-muted-foreground"
      >
        {task.description}
      </Text>
    </motion.button>
  );
}
