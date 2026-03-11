import type { Task } from '@orka/types';
import { Checkbox, Text, Tooltip } from '@orka/ui';
import { cn } from '@orka/utils';
import { Link } from '@tanstack/react-router';
import { Trash2 } from 'lucide-react';
import { getTaskPreview } from './utils';

interface TaskListItemProps {
  task: Task;
  selectable?: boolean;
  selected?: boolean;
  onSelectChange?: (checked: boolean) => void;
  onDelete?: () => void;
}

export function TaskListItem({
  task,
  selectable = false,
  selected = false,
  onSelectChange,
  onDelete,
}: TaskListItemProps) {
  const preview = getTaskPreview(task);

  return (
    <div
      className={cn(
        'group flex items-center gap-3 px-2 py-3 transition-colors',
        selected && 'bg-primary/5',
        'hover:bg-muted/60'
      )}
      data-test-id={`task-item-${task.id}`}
    >
      {selectable && (
        <Checkbox
          size="sm"
          checked={selected}
          onCheckedChange={onSelectChange}
          aria-label={`${preview.slice(0, 30)} 선택`}
          data-test-id={`task-checkbox-${task.id}`}
        />
      )}
      <Link
        to="/chat/$id"
        params={{ id: task.id }}
        className="min-w-0 flex-1"
      >
        <Text
          as="p"
          typography="body-sm-medium"
          lineLimit={1}
        >
          {preview}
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
      </Link>
      {onDelete && (
        <Tooltip content="삭제">
          <button
            type="button"
            onClick={onDelete}
            className={cn(
              'shrink-0 rounded-lg p-1.5 text-muted-foreground transition-colors',
              'opacity-0 group-hover:opacity-100',
              'hover:bg-destructive/10 hover:text-destructive',
              'focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40'
            )}
            aria-label="삭제"
            data-test-id={`task-delete-${task.id}`}
          >
            <Trash2 size={15} />
          </button>
        </Tooltip>
      )}
    </div>
  );
}
