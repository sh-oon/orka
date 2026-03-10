'use client';

import type { Task } from '@orka/types';
import { Badge, Text } from '@orka/ui';
import type { LucideIcon } from 'lucide-react';
import { AlertCircle, Ban, CheckCircle2, Clock, Loader2, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';

const stateConfig: Record<string, { label: string; icon: LucideIcon; color: string; bg: string }> =
  {
    submitted: { label: '제출됨', icon: Clock, color: 'text-muted-foreground', bg: 'bg-muted' },
    working: { label: '진행 중', icon: Loader2, color: 'text-primary', bg: 'bg-muted' },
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
    canceled: { label: '취소됨', icon: Ban, color: 'text-muted-foreground', bg: 'bg-muted' },
    failed: { label: '실패', icon: XCircle, color: 'text-red-600', bg: 'bg-red-50' },
  };

export function TaskListItem({ task, index = 0 }: { task: Task; index?: number }) {
  const config = stateConfig[task.status.state] ?? stateConfig.submitted;
  const Icon = config.icon;
  const firstText = task.history?.[0]?.parts.find((p) => p.type === 'text');
  const preview = firstText?.type === 'text' ? firstText.text : '작업 상세 보기';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30, delay: index * 0.04 }}
    >
      <Link
        href={`/activity/${task.id}`}
        className="flex items-center gap-4 rounded-2xl border border-border bg-background p-4 transition-shadow hover:shadow-sm"
        data-test-id={`task-item-${task.id}`}
      >
        <div className={`rounded-xl p-2.5 ${config.bg}`}>
          <Icon
            size={20}
            className={config.color}
          />
        </div>
        <div className="min-w-0 flex-1">
          <Text
            as="p"
            typography="body-sm-semibold"
            lineLimit={1}
          >
            {preview.slice(0, 60)}
            {preview.length > 60 ? '...' : ''}
          </Text>
          <Text
            as="p"
            typography="body-xs-regular"
            className="mt-0.5 text-muted-foreground"
          >
            {new Date(task.status.timestamp).toLocaleDateString('ko-KR', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </div>
        <Badge
          variant={
            task.status.state === 'completed'
              ? 'success'
              : task.status.state === 'failed'
                ? 'destructive'
                : task.status.state === 'input-required'
                  ? 'warning'
                  : 'default'
          }
        >
          {config.label}
        </Badge>
      </Link>
    </motion.div>
  );
}
