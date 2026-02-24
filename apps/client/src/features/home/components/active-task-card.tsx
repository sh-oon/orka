import type { LucideIcon } from 'lucide-react';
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

export function ActiveTaskCard({ task }: { task: ActiveTask }) {
  return (
    <Link
      to={`/activity/${task.id}`}
      className="block"
      data-test-id={`active-task-${task.id}`}
    >
      <div className="rounded-[2rem] border border-slate-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div
              className={`${task.color} rounded-2xl p-2.5 text-white shadow-lg shadow-indigo-100`}
            >
              <task.icon size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">{task.title}</h4>
              <p className="text-[11px] font-medium text-slate-400">
                {task.agentName} &middot; {task.status}
              </p>
            </div>
          </div>
          <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-600">
            {task.progress}%
          </span>
        </div>
        <ProgressBar
          value={task.progress}
          className={task.color}
        />
      </div>
    </Link>
  );
}
