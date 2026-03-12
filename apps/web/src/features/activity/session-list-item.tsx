import { Flex, Text } from '@orka/ui';
import { cn } from '@orka/utils';
import { Link } from '@tanstack/react-router';
import { FileText, MessageSquare, Zap } from 'lucide-react';
import type { SessionSummary } from '@/queries/use-tasks';

interface SessionListItemProps {
  session: SessionSummary;
}

const statusLabelMap: Record<string, { label: string; className: string }> = {
  completed: {
    label: '완료',
    className: 'text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950',
  },
  working: {
    label: '진행 중',
    className: 'text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950',
  },
  failed: { label: '실패', className: 'text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950' },
  canceled: { label: '취소됨', className: 'text-muted-foreground bg-muted' },
  submitted: {
    label: '대기 중',
    className: 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950',
  },
  'input-required': {
    label: '입력 필요',
    className: 'text-violet-600 bg-violet-50 dark:text-violet-400 dark:bg-violet-950',
  },
};

export function SessionListItem({ session }: SessionListItemProps) {
  const statusInfo = statusLabelMap[session.status] ?? statusLabelMap.completed;

  return (
    <Link
      to="/chat/$id"
      params={{ id: session.taskId }}
      className="flex items-center gap-3 rounded-xl px-3 py-3.5 transition-colors hover:bg-muted/60"
      data-test-id={`session-item-${session.sessionId}`}
    >
      <Flex
        align="center"
        justify="center"
        className="h-10 w-10 shrink-0 rounded-xl bg-muted"
      >
        <MessageSquare
          size={18}
          className="text-muted-foreground"
        />
      </Flex>

      <div className="min-w-0 flex-1">
        <Text
          as="p"
          typography="body-sm-medium"
          lineLimit={1}
        >
          {session.preview || '새 대화'}
        </Text>
        <Flex
          align="center"
          gap={2}
          className="mt-0.5"
        >
          <Text
            as="span"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            {new Date(session.timestamp).toLocaleDateString('ko-KR', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
          {session.usageCount > 0 && (
            <Flex
              align="center"
              gap={1}
              className="text-muted-foreground"
            >
              <Zap size={11} />
              <Text
                as="span"
                typography="body-xs-regular"
              >
                {session.usageCount}회
              </Text>
            </Flex>
          )}
          {session.artifactCount > 0 && (
            <Flex
              align="center"
              gap={1}
              className="text-muted-foreground"
            >
              <FileText size={11} />
              <Text
                as="span"
                typography="body-xs-regular"
              >
                {session.artifactCount}
              </Text>
            </Flex>
          )}
        </Flex>
      </div>

      <span
        className={cn(
          'shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium',
          statusInfo.className
        )}
      >
        {statusInfo.label}
      </span>
    </Link>
  );
}
