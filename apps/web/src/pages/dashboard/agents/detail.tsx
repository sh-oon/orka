import { useState } from 'react';
import {
  Badge,
  Button,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  toast,
} from '@a2a/ui';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAgent, useAgentCard, useDeleteAgent, useTasksByAgent } from '@/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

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
  unknown: 'default',
};

export function AgentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const { data: agent } = useAgent(id!);
  const { data: tasks } = useTasksByAgent(id!);
  const { data: agentCard } = useAgentCard(id!);
  const deleteAgent = useDeleteAgent();

  const handleDelete = async () => {
    try {
      await deleteAgent.mutateAsync(id!);
      toast.success('Agent deleted');
      navigate('/dashboard/agents');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete agent');
    } finally {
      setShowDeleteDialog(false);
    }
  };

  return (
    <section aria-label={`Agent: ${agent.name}`}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{agent.name}</h1>
          <p className="mt-1 text-gray-600">{agent.description}</p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/dashboard/agents/${id}/edit`}
            tabIndex={-1}
          >
            <Button
              variant="outline"
              data-test-id="agent-detail-edit"
            >
              Edit
            </Button>
          </Link>
          <Button
            variant="destructive"
            onClick={() => setShowDeleteDialog(true)}
            data-test-id="agent-detail-delete-trigger"
          >
            Delete
          </Button>
          <Dialog
            isOpen={showDeleteDialog}
            onClose={() => setShowDeleteDialog(false)}
          >
            <DialogHeader>
              <DialogTitle>Delete Agent</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete &quot;{agent.name}&quot;? This action cannot be
                undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setShowDeleteDialog(false)}
                data-test-id="agent-detail-delete-cancel"
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={deleteAgent.isPending}
                onClick={handleDelete}
                data-test-id="agent-detail-delete-confirm"
              >
                {deleteAgent.isPending ? 'Deleting...' : 'Delete'}
              </Button>
            </DialogFooter>
          </Dialog>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Details */}
        <Card data-test-id="agent-detail-info">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="font-medium text-gray-500">URL</dt>
                <dd className="break-all text-gray-900">{agent.url}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium text-gray-500">Version</dt>
                <dd className="text-gray-900">{agent.version}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="font-medium text-gray-500">Created</dt>
                <dd className="text-gray-900">
                  {new Date(agent.createdAt).toLocaleDateString()}
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Capabilities */}
        <Card data-test-id="agent-detail-capabilities">
          <CardHeader>
            <CardTitle>Capabilities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Badge variant={agent.capabilities.streaming ? 'success' : 'default'}>
                Streaming: {agent.capabilities.streaming ? 'Yes' : 'No'}
              </Badge>
              <Badge variant={agent.capabilities.pushNotifications ? 'success' : 'default'}>
                Push Notifications: {agent.capabilities.pushNotifications ? 'Yes' : 'No'}
              </Badge>
              <Badge
                variant={agent.capabilities.stateTransitionHistory ? 'success' : 'default'}
              >
                State History: {agent.capabilities.stateTransitionHistory ? 'Yes' : 'No'}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card data-test-id="agent-detail-skills">
          <CardHeader>
            <CardTitle>Skills ({agent.skills.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {agent.skills.length === 0 ? (
              <p
                className="text-sm text-gray-400"
                data-test-id="agent-no-skills"
              >
                No skills defined
              </p>
            ) : (
              <ul
                className="space-y-3"
                data-test-id="agent-skills-list"
              >
                {agent.skills.map((skill) => (
                  <li
                    key={skill.id}
                    className="rounded-md border border-gray-100 p-3"
                  >
                    <p className="font-medium text-gray-900">{skill.name}</p>
                    <p className="mt-1 text-sm text-gray-500">{skill.description}</p>
                    {skill.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {skill.tags.map((tag) => (
                          <Badge
                            key={tag}
                            variant="default"
                          >
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Recent tasks */}
        <Card data-test-id="agent-detail-tasks">
          <CardHeader>
            <CardTitle>Recent Tasks ({tasks.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {tasks.length === 0 ? (
              <p className="text-sm text-gray-400">No tasks for this agent</p>
            ) : (
              <ul className="space-y-2">
                {tasks.slice(0, 10).map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between rounded-md border border-gray-100 p-3 text-sm"
                  >
                    <Link
                      to={`/dashboard/tasks/${task.id}`}
                      className="max-w-[200px] truncate font-mono text-xs text-blue-600 hover:text-blue-500"
                      data-test-id={`agent-task-link-${task.id}`}
                    >
                      {task.id}
                    </Link>
                    <Badge variant={stateVariant[task.status.state] ?? 'default'}>
                      {task.status.state}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Agent Card JSON */}
      {agentCard && (
        <Card
          className="mt-6"
          data-test-id="agent-detail-card-json"
        >
          <CardHeader>
            <CardTitle>Agent Card JSON</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="overflow-auto rounded-md bg-gray-900 p-4 text-sm text-gray-100">
              <code>{agentCard}</code>
            </pre>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
