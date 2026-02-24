import type { Task } from '@a2a/types';
import { Badge } from '@a2a/ui';
import { useSuspenseQueries } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { apiClient } from '@/lib/api-client';
import { taskKeys, useAgents } from '@/queries';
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
        const data = await apiClient.get(`api/tasks/agent/${agentId}`).json<Task[]>();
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
          <CardTitle className="text-sm font-medium text-gray-500">Total Tasks</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-gray-900">{allTasks.length}</p>
        </CardContent>
      </Card>

      <Card data-test-id="stat-tasks-by-state">
        <CardHeader>
          <CardTitle className="text-sm font-medium text-gray-500">Tasks by State</CardTitle>
        </CardHeader>
        <CardContent>
          {Object.keys(tasksByState).length === 0 ? (
            <p className="text-sm text-gray-400">No tasks yet</p>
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
// Component
// ---------------------------------------------------------------------------

export function DashboardPage() {
  const { data: agents } = useAgents();
  const activeAgents = agents.length;

  return (
    <section aria-label="Dashboard overview">
      <h1 className="text-2xl font-bold text-gray-900">Overview</h1>

      {/* Stats cards */}
      <div
        className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        data-test-id="dashboard-stats"
      >
        <Card data-test-id="stat-total-agents">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-500">Total Agents</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">{agents.length}</p>
          </CardContent>
        </Card>

        <Card data-test-id="stat-active-agents">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-500">Active Agents</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">{activeAgents}</p>
          </CardContent>
        </Card>

        <DashboardContent agentIds={agents.map((a) => a.id)} />
      </div>

      {/* Recent agents */}
      <section
        className="mt-10"
        aria-label="Recent agents"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Agents</h2>
          <Link
            to="/dashboard/agents"
            className="text-sm font-medium text-blue-600 hover:text-blue-500"
            data-test-id="dashboard-view-all-agents"
          >
            View all
          </Link>
        </div>

        {agents.length === 0 ? (
          <div
            className="mt-4 rounded-md border border-dashed border-gray-300 px-6 py-10 text-center text-sm text-gray-500"
            data-test-id="dashboard-empty-agents"
          >
            No agents yet.{' '}
            <Link
              to="/dashboard/agents/new"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              Create your first agent
            </Link>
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
                      <p className="text-sm text-gray-500">v{agent.version}</p>
                    </CardHeader>
                    <CardContent>
                      <p className="line-clamp-2 text-sm text-gray-600">{agent.description}</p>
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
