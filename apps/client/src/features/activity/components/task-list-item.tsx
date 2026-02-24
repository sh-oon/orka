import type { Task } from '@a2a/types';
import type { LucideIcon } from 'lucide-react';
import { AlertCircle, Ban, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

const stateConfig: Record<string, { label: string; icon: LucideIcon; color: string; bg: string }> =
  {
    submitted: { label: '제출됨', icon: Clock, color: 'text-slate-500', bg: 'bg-slate-100' },
    working: { label: '진행 중', icon: Loader2, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    'input-required': {
      label: '입력 필요',
      icon: AlertCircle,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
    },
    completed: {
      label: '완료',
      icon: CheckCircle2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
    },
    canceled: { label: '취소됨', icon: Ban, color: 'text-slate-400', bg: 'bg-slate-50' },
    failed: { label: '실패', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
  };

export function TaskListItem({ task }: { task: Task }) {
  const config = stateConfig[task.status.state] ?? stateConfig.submitted;
  const Icon = config.icon;
  const firstText = task.history?.[0]?.parts.find((p) => p.type === 'text');
  const preview = firstText?.type === 'text' ? firstText.text : '작업 상세 보기';

  return (
    <Link
      to={`/activity/${task.id}`}
      className="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 transition-shadow hover:shadow-sm"
      data-test-id={`task-item-${task.id}`}
    >
      <div className={`rounded-xl p-2.5 ${config.bg}`}>
        <Icon
          size={20}
          className={config.color}
        />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-slate-900">
          {preview.slice(0, 60)}
          {preview.length > 60 ? '...' : ''}
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          {new Date(task.status.timestamp).toLocaleDateString('ko-KR', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${config.bg} ${config.color}`}
      >
        {config.label}
      </span>
    </Link>
  );
}
