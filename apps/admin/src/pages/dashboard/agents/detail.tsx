import { Badge, Button, Switch, Text } from '@a2a/ui';
import { Link, useParams } from 'react-router-dom';
import { useAgent, useAgentCard, useTasksByAgent, useToggleAgentPublic } from '@/queries';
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

  const { data: agent } = useAgent(id!);
  const { data: tasks } = useTasksByAgent(id!);
  const { data: agentCard } = useAgentCard(id!);
  const togglePublic = useToggleAgentPublic(id!);

  return (
    <section aria-label={`Agent: ${agent.name}`}>
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Text
            as="h1"
            typography="title-lg-bold"
            className="text-gray-900"
          >
            {agent.name}
          </Text>
          <Text
            as="p"
            typography="body-md-regular"
            className="mt-1 text-gray-600"
          >
            {agent.description}
          </Text>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/dashboard/agents/${id}/conversation`}
            tabIndex={-1}
          >
            <Button
              variant="outline"
              data-test-id="agent-detail-conversation"
            >
              Conversation
            </Button>
          </Link>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Details */}
        <Card data-test-id="agent-detail-info">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3">
              {agent.url && (
                <div className="flex justify-between">
                  <Text
                    as="dt"
                    typography="body-sm-medium"
                    className="text-gray-500"
                  >
                    URL
                  </Text>
                  <Text
                    as="dd"
                    typography="body-sm-regular"
                    className="break-all text-gray-900"
                  >
                    {agent.url}
                  </Text>
                </div>
              )}
              <div className="flex justify-between">
                <Text
                  as="dt"
                  typography="body-sm-medium"
                  className="text-gray-500"
                >
                  Version
                </Text>
                <Text
                  as="dd"
                  typography="body-sm-regular"
                  className="text-gray-900"
                >
                  {agent.version}
                </Text>
              </div>
              <div className="flex justify-between">
                <Text
                  as="dt"
                  typography="body-sm-medium"
                  className="text-gray-500"
                >
                  Created
                </Text>
                <Text
                  as="dd"
                  typography="body-sm-regular"
                  className="text-gray-900"
                >
                  {new Date(agent.createdAt).toLocaleDateString()}
                </Text>
              </div>
              <div className="flex items-center justify-between">
                <Text
                  as="dt"
                  typography="body-sm-medium"
                  className="text-gray-500"
                >
                  Client 공개
                </Text>
                <dd>
                  <Switch
                    checked={agent.isPublic}
                    onCheckedChange={(checked) => togglePublic.mutate(checked)}
                    data-test-id="agent-public-toggle"
                  />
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
              <Badge variant={agent.capabilities.stateTransitionHistory ? 'success' : 'default'}>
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
              <Text
                as="p"
                typography="body-sm-regular"
                className="text-gray-400"
                data-test-id="agent-no-skills"
              >
                No skills defined
              </Text>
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
                    <Text
                      as="p"
                      typography="body-md-medium"
                      className="text-gray-900"
                    >
                      {skill.name}
                    </Text>
                    <Text
                      as="p"
                      typography="body-sm-regular"
                      className="mt-1 text-gray-500"
                    >
                      {skill.description}
                    </Text>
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
              <Text
                as="p"
                typography="body-sm-regular"
                className="text-gray-400"
              >
                No tasks for this agent
              </Text>
            ) : (
              <ul className="space-y-2">
                {tasks.slice(0, 10).map((task) => (
                  <li
                    key={task.id}
                    className="flex items-center justify-between rounded-md border border-gray-100 p-3"
                  >
                    <Link
                      to={`/dashboard/tasks/${task.id}`}
                      className="max-w-[200px] truncate"
                      data-test-id={`agent-task-link-${task.id}`}
                    >
                      <Text
                        as="span"
                        typography="body-xs-regular"
                        className="font-mono text-blue-600 hover:text-blue-500"
                      >
                        {task.id}
                      </Text>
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
            <pre className="overflow-auto rounded-md bg-gray-900 p-4">
              <Text
                as="code"
                typography="body-sm-regular"
                className="text-gray-100"
              >
                {agentCard}
              </Text>
            </pre>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
