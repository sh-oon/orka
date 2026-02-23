import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
} from '@a2a/ui';
import type { AgentCard, Task } from '@a2a/types';
import { api } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types for API responses
// ---------------------------------------------------------------------------

interface AgentRecord {
  id: string;
  name: string;
  description: string;
  url: string;
  version: string;
  capabilities: AgentCard['capabilities'];
  skills: AgentCard['skills'];
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const stateVariant: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
  submitted: 'info',
  working: 'warning',
  'input-required': 'warning',
  completed: 'success',
  canceled: 'default',
  failed: 'error',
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
// Component
// ---------------------------------------------------------------------------

export function DashboardPage() {
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const agentsData = await api<AgentRecord[]>('/api/agents');

        // Fetch tasks for each agent individually and merge
        const nested = await Promise.all(
          agentsData.map((a) =>
            api<Task[]>(`/api/tasks/agent/${a.id}`).catch(() => [] as Task[]),
          ),
        );

        if (!cancelled) {
          setAgents(agentsData);
          setTasks(nested.flat());
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard');
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-20 text-gray-500"
        data-test-id="dashboard-loading"
      >
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700"
        data-test-id="dashboard-error"
      >
        {error}
      </div>
    );
  }

  const activeAgents = agents.length;
  const tasksByState = countTasksByState(tasks);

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
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Agents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">{agents.length}</p>
          </CardContent>
        </Card>

        <Card data-test-id="stat-active-agents">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-500">
              Active Agents
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">{activeAgents}</p>
          </CardContent>
        </Card>

        <Card data-test-id="stat-total-tasks">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-500">
              Total Tasks
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-900">{tasks.length}</p>
          </CardContent>
        </Card>

        <Card data-test-id="stat-tasks-by-state">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-500">
              Tasks by State
            </CardTitle>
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
      </div>

      {/* Recent agents */}
      <section className="mt-10" aria-label="Recent agents">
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
                      <p className="line-clamp-2 text-sm text-gray-600">
                        {agent.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1">
                        {agent.skills.slice(0, 3).map((skill) => (
                          <Badge key={skill.id} variant="info">
                            {skill.name}
                          </Badge>
                        ))}
                        {agent.skills.length > 3 && (
                          <Badge variant="default">
                            +{agent.skills.length - 3}
                          </Badge>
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
