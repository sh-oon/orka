import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  Button,
  MarkdownRenderer,
  Switch,
  TabContent,
  TabList,
  Tabs,
  TabTrigger,
  Text,
  Textarea,
} from '@orka/ui';
import { Link, useParams } from 'react-router-dom';
import {
  useAgent,
  useAgentCard,
  useTasksByAgent,
  useToggleAgentPublic,
  useUpdateSystemPrompt,
} from '@/queries';
import { taskStateVariant } from '@/shared/lib/task-state-variant';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

export function AgentDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: agent } = useAgent(id!);
  const { data: tasks } = useTasksByAgent(id!);
  const { data: agentCard } = useAgentCard(id!);
  const togglePublic = useToggleAgentPublic(id!);
  const updateSystemPrompt = useUpdateSystemPrompt(id!);

  const [promptDraft, setPromptDraft] = useState(agent.systemPrompt ?? '');
  const isDirty = promptDraft !== (agent.systemPrompt ?? '');

  useEffect(() => {
    setPromptDraft(agent.systemPrompt ?? '');
  }, [agent.systemPrompt]);

  const handleSavePrompt = useCallback(() => {
    const value = promptDraft.trim() || null;
    updateSystemPrompt.mutate(value);
  }, [promptDraft, updateSystemPrompt]);

  const handleResetPrompt = useCallback(() => {
    setPromptDraft(agent.systemPrompt ?? '');
  }, [agent.systemPrompt]);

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

      {/* System Prompt Editor */}
      <Card
        className="mt-6"
        data-test-id="agent-system-prompt"
      >
        <CardHeader>
          <CardTitle>System Prompt</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="write">
            <TabList className="w-fit">
              <TabTrigger value="write">Write</TabTrigger>
              <TabTrigger value="preview">Preview</TabTrigger>
            </TabList>
            <TabContent value="write">
              <Textarea
                value={promptDraft}
                onChange={(e) => setPromptDraft(e.target.value)}
                placeholder="마크다운으로 시스템 프롬프트를 입력하세요. 비워두면 기본 프롬프트가 사용됩니다."
                rows={12}
                className="font-mono text-sm"
                data-test-id="agent-system-prompt-input"
              />
            </TabContent>
            <TabContent value="preview">
              <div
                className="min-h-[240px] rounded-md border border-gray-200 bg-gray-50 p-4"
                data-test-id="agent-system-prompt-preview"
              >
                {promptDraft.trim() ? (
                  <MarkdownRenderer>{promptDraft}</MarkdownRenderer>
                ) : (
                  <Text
                    as="p"
                    typography="body-sm-regular"
                    className="text-gray-400"
                  >
                    프롬프트를 입력하면 여기에 미리보기가 표시됩니다.
                  </Text>
                )}
              </div>
            </TabContent>
          </Tabs>
          <div className="mt-3 flex items-center gap-2">
            <Button
              size="sm"
              onClick={handleSavePrompt}
              disabled={!isDirty || updateSystemPrompt.isPending}
              data-test-id="agent-system-prompt-save"
            >
              {updateSystemPrompt.isPending ? 'Saving...' : 'Save'}
            </Button>
            {isDirty && (
              <Button
                size="sm"
                variant="outline"
                onClick={handleResetPrompt}
                data-test-id="agent-system-prompt-reset"
              >
                Reset
              </Button>
            )}
            {updateSystemPrompt.isSuccess && !isDirty && (
              <Text
                as="span"
                typography="body-sm-regular"
                className="text-green-600"
              >
                Saved
              </Text>
            )}
          </div>
        </CardContent>
      </Card>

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
                    <Badge variant={taskStateVariant[task.status.state] ?? 'default'}>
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
