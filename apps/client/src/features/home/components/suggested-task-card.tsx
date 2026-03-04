import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

export interface SuggestedTask {
  title: string;
  icon: string;
  description: string;
  prompt: string;
}

export function SuggestedTaskCard({ task }: { task: SuggestedTask }) {
  const navigate = useNavigate();

  return (
    <motion.button
      type="button"
      onClick={() => navigate(`/chat?q=${encodeURIComponent(task.prompt)}`)}
      className="group flex min-w-[140px] cursor-pointer flex-col items-center rounded-3xl border border-border bg-background p-4 text-center transition-colors hover:border-border hover:bg-muted/30"
      whileTap={{ scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      data-test-id={`suggested-task-${task.title}`}
    >
      <span className="mb-3 text-3xl transition-transform group-hover:scale-110">{task.icon}</span>
      <p className="mb-1 text-xs font-bold text-foreground">{task.title}</p>
      <p className="text-[10px] text-muted-foreground">{task.description}</p>
    </motion.button>
  );
}
