import { Badge, Button, Icon, Spinner, Text } from '@a2a/ui';
import { useTasksByAgentLazy } from '@/queries';

const stateVariant: Record<
  string,
  'default' | 'success' | 'warning' | 'destructive' | 'secondary'
> = {
  submitted: 'secondary',
  working: 'warning',
  'input-required': 'warning',
  completed: 'success',
  canceled: 'default',
  failed: 'destructive',
};

export interface ConversationHistoryProps {
  agentId: string;
  currentTaskId: string | null;
  onSelectTask: (taskId: string) => void;
  onNewConversation: () => void;
}

export function ConversationHistory({
  agentId,
  currentTaskId,
  onSelectTask,
  onNewConversation,
}: ConversationHistoryProps) {
  const { data: tasks, isLoading } = useTasksByAgentLazy(agentId);

  return (
    <div
      className="flex h-full w-64 flex-col border-r border-gray-200"
      data-test-id="conversation-history-sidebar"
    >
      <div className="flex items-center justify-between border-b border-gray-200 p-3">
        <Text
          as="span"
          typography="body-sm-semibold"
        >
          History
        </Text>
        <Button
          variant="ghost"
          size="sm"
          onClick={onNewConversation}
          aria-label="New conversation"
          data-test-id="conversation-history-new"
        >
          <Icon
            name="plus"
            size={16}
          />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoading ? (
          <div className="flex justify-center p-4">
            <Spinner
              size="sm"
              label="Loading history"
            />
          </div>
        ) : !tasks || tasks.length === 0 ? (
          <div className="p-4">
            <Text
              as="p"
              typography="body-xs-regular"
              className="text-muted-foreground text-center"
            >
              No conversations yet.
            </Text>
          </div>
        ) : (
          <ul className="divide-y divide-gray-100">
            {tasks.map((task) => {
              const isSelected = task.id === currentTaskId;
              const date = new Date(task.status.timestamp);
              const dateStr = date.toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
              });
              const timeStr = date.toLocaleTimeString(undefined, {
                hour: '2-digit',
                minute: '2-digit',
              });

              return (
                <li key={task.id}>
                  <button
                    type="button"
                    onClick={() => onSelectTask(task.id)}
                    className={`w-full px-3 py-2.5 text-left transition-colors hover:bg-gray-50 ${
                      isSelected ? 'bg-blue-50' : ''
                    }`}
                    data-test-id={`conversation-history-item-${task.id}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Text
                        as="span"
                        typography="body-xs-medium"
                        className="truncate"
                      >
                        {task.id.slice(0, 8)}...
                      </Text>
                      <Badge variant={stateVariant[task.status.state] ?? 'default'}>
                        {task.status.state}
                      </Badge>
                    </div>
                    <Text
                      as="span"
                      typography="body-xs-regular"
                      className="text-muted-foreground mt-0.5 block"
                    >
                      {dateStr} {timeStr}
                    </Text>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
