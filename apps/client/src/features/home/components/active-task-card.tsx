import type { LucideIcon } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ProgressBar } from '@/shared/ui/progress-bar';

export interface ActiveTask {
  id: string;
  title: string;
  progress: number;
  agentName: string;
  status: string;
  icon: LucideIcon;
  color: string;
}

export function ActiveTaskCard({ task, index = 0 }: { task: ActiveTask; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30, delay: index * 0.06 }}
      whileHover={{ y: -2 }}
    >
      <Link
        to={`/activity/${task.id}`}
        className="block"
        data-test-id={`active-task-${task.id}`}
      >
        <div className="rounded-[2rem] border border-border bg-background p-5 shadow-sm transition-shadow hover:shadow-md">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={`${task.color} rounded-2xl p-2.5 text-white shadow-soft-sm`}>
                <task.icon size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-foreground">{task.title}</h4>
                <p className="text-[11px] font-medium text-muted-foreground">
                  {task.agentName} &middot; {task.status}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-muted px-3 py-1 text-xs font-bold text-primary">
              {task.progress}%
            </span>
          </div>
          <ProgressBar
            value={task.progress}
            className={task.color}
          />
        </div>
      </Link>
    </motion.div>
  );
}
