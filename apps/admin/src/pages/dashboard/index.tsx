import type { Task } from '@a2a/types';
import { Badge, Text } from '@a2a/ui';
import { useSuspenseQueries } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { apiClient } from '@/lib/api-client';
import { taskKeys, useAgents, useUsageOverview } from '@/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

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

function countTasksByState(tasks: Task[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const t of tasks) {
    const state = t.status.state;
    counts[state] = (counts[state] || 0) + 1;
  }
  return counts;
}

// ---------------------------------------------------------------------------
// Inner component to load tasks for all agents
// ---------------------------------------------------------------------------

function DashboardContent({ agentIds }: { agentIds: string[] }) {
  const results = useSuspenseQueries({
    queries: agentIds.map((agentId) => ({
      queryKey: taskKeys.byAgent(agentId),
      queryFn: async () => {
        const data = await apiClient.get(`/api/tasks/agent/${agentId}`).json<Task[]>();
        return data.sort(
          (a, b) => new Date(b.status.timestamp).getTime() - new Date(a.status.timestamp).getTime()
        );
      },
    })),
  });
  const allTasks = results.flatMap((r) => r.data);

  const tasksByState = countTasksByState(allTasks);

  return (
    <>
      <Card data-test-id="stat-total-tasks">
        <CardHeader>
          <Text
            as="h3"
            typography="body-sm-medium"
            className="text-gray-500"
          >
            Total Tasks
          </Text>
        </CardHeader>
        <CardContent>
          <Text
            as="p"
            typography="title-xl-bold"
            className="text-gray-900"
          >
            {allTasks.length}
          </Text>
        </CardContent>
      </Card>

      <Card data-test-id="stat-tasks-by-state">
        <CardHeader>
          <Text
            as="h3"
            typography="body-sm-medium"
            className="text-gray-500"
          >
            Tasks by State
          </Text>
        </CardHeader>
        <CardContent>
          {Object.keys(tasksByState).length === 0 ? (
            <Text
              as="p"
              typography="body-sm-regular"
              className="text-gray-400"
            >
              No tasks yet
            </Text>
          ) : (
            <div className="flex flex-wrap gap-2">
              {Object.entries(tasksByState).map(([state, count]) => (
                <Badge
                  key={state}
                  variant={stateVariant[state] ?? 'default'}
                >
                  {state}: {count}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------------
// Usage Overview
// ---------------------------------------------------------------------------

function UsageOverviewCards() {
  const { data: overview } = useUsageOverview();

  if (!overview) return null;

  return (
    <>
      <Card data-test-id="stat-today-requests">
        <CardHeader>
          <Text
            as="h3"
            typography="body-sm-medium"
            className="text-gray-500"
          >
            Today Requests
          </Text>
        </CardHeader>
        <CardContent>
          <Text
            as="p"
            typography="title-xl-bold"
            className="text-gray-900"
          >
            {overview.todayRequests.toLocaleString()}
          </Text>
        </CardContent>
      </Card>

      <Card data-test-id="stat-monthly-requests">
        <CardHeader>
          <Text
            as="h3"
            typography="body-sm-medium"
            className="text-gray-500"
          >
            Monthly Requests
          </Text>
        </CardHeader>
        <CardContent>
          <Text
            as="p"
            typography="title-xl-bold"
            className="text-gray-900"
          >
            {overview.monthlyRequests.toLocaleString()}
          </Text>
        </CardContent>
      </Card>

      <Card data-test-id="stat-active-users">
        <CardHeader>
          <Text
            as="h3"
            typography="body-sm-medium"
            className="text-gray-500"
          >
            Active Users
          </Text>
        </CardHeader>
        <CardContent>
          <Text
            as="p"
            typography="title-xl-bold"
            className="text-gray-900"
          >
            {overview.activeUsers}
          </Text>
        </CardContent>
      </Card>
    </>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function DashboardPage() {
  const { data: agents } = useAgents();
  const activeAgents = agents.length;

  return (
    <section aria-label="Dashboard overview">
      <Text
        as="h1"
        typography="title-lg-bold"
        className="text-gray-900"
      >
        Overview
      </Text>

      {/* Stats cards */}
      <div
        className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        data-test-id="dashboard-stats"
      >
        <Card data-test-id="stat-total-agents">
          <CardHeader>
            <Text
              as="h3"
              typography="body-sm-medium"
              className="text-gray-500"
            >
              Total Agents
            </Text>
          </CardHeader>
          <CardContent>
            <Text
              as="p"
              typography="title-xl-bold"
              className="text-gray-900"
            >
              {agents.length}
            </Text>
          </CardContent>
        </Card>

        <Card data-test-id="stat-active-agents">
          <CardHeader>
            <Text
              as="h3"
              typography="body-sm-medium"
              className="text-gray-500"
            >
              Active Agents
            </Text>
          </CardHeader>
          <CardContent>
            <Text
              as="p"
              typography="title-xl-bold"
              className="text-gray-900"
            >
              {activeAgents}
            </Text>
          </CardContent>
        </Card>

        <DashboardContent agentIds={agents.map((a) => a.id)} />
        <UsageOverviewCards />
      </div>

      {/* Recent agents */}
      <section
        className="mt-10"
        aria-label="Recent agents"
      >
        <div className="flex items-center justify-between">
          <Text
            as="h2"
            typography="title-sm-semibold"
            className="text-gray-900"
          >
            Recent Agents
          </Text>
          <Link
            to="/dashboard/agents"
            data-test-id="dashboard-view-all-agents"
          >
            <Text
              as="span"
              typography="body-sm-medium"
              className="text-blue-600 hover:text-blue-500"
            >
              View all
            </Text>
          </Link>
        </div>

        {agents.length === 0 ? (
          <div
            className="mt-4 rounded-md border border-dashed border-gray-300 px-6 py-10 text-center"
            data-test-id="dashboard-empty-agents"
          >
            <Text
              as="p"
              typography="body-sm-regular"
              className="text-gray-500"
            >
              No agents yet.
            </Text>
          </div>
        ) : (
          <ul
            className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
            data-test-id="dashboard-agents-list"
          >
            {agents.slice(0, 6).map((agent) => (
              <li key={agent.id}>
                <Link to={`/dashboard/agents/${agent.id}`}>
                  <Card className="transition-shadow hover:shadow-md">
                    <CardHeader>
                      <CardTitle>{agent.name}</CardTitle>
                      <Text
                        as="p"
                        typography="body-sm-regular"
                        className="text-gray-500"
                      >
                        v{agent.version}
                      </Text>
                    </CardHeader>
                    <CardContent>
                      <Text
                        as="p"
                        typography="body-sm-regular"
                        lineLimit={2}
                        className="text-gray-600"
                      >
                        {agent.description}
                      </Text>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {agent.skills.slice(0, 3).map((skill) => (
                          <Badge
                            key={skill.id}
                            variant="secondary"
                          >
                            {skill.name}
                          </Badge>
                        ))}
                        {agent.skills.length > 3 && (
                          <Badge variant="default">+{agent.skills.length - 3}</Badge>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}
