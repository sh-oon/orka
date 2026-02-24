import { useEffect, useState } from 'react';
import type { AgentCapabilities, AgentSkill } from '@a2a/types';
import { Badge, Button } from '@a2a/ui';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/shared/ui/card';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AgentRecord {
  id: string;
  name: string;
  description: string;
  url: string;
  version: string;
  capabilities: AgentCapabilities;
  skills: AgentSkill[];
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function AgentsPage() {
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    api<AgentRecord[]>('/api/agents')
      .then((data) => {
        if (!cancelled) setAgents(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load agents');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-20 text-gray-500"
        data-test-id="agents-loading"
      >
        Loading agents...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700"
        data-test-id="agents-error"
      >
        {error}
      </div>
    );
  }

  return (
    <section aria-label="Agents list">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Agents</h1>
        <Link to="/dashboard/agents/new">
          <Button data-test-id="agents-create-button">Create Agent</Button>
        </Link>
      </div>

      {agents.length === 0 ? (
        <div
          className="mt-8 rounded-md border border-dashed border-gray-300 px-6 py-16 text-center"
          data-test-id="agents-empty"
        >
          <p className="text-gray-500">No agents registered yet.</p>
          <Link
            to="/dashboard/agents/new"
            className="mt-2 inline-block"
          >
            <Button
              variant="outline"
              size="sm"
              data-test-id="agents-empty-create"
            >
              Create your first agent
            </Button>
          </Link>
        </div>
      ) : (
        <ul
          className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          data-test-id="agents-grid"
        >
          {agents.map((agent) => (
            <li key={agent.id}>
              <Link
                to={`/dashboard/agents/${agent.id}`}
                className="block h-full"
              >
                <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle>{agent.name}</CardTitle>
                      <Badge variant="secondary">v{agent.version}</Badge>
                    </div>
                    <CardDescription className="line-clamp-2">{agent.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1">
                    <div className="flex flex-wrap gap-1">
                      {agent.skills.map((skill) => (
                        <Badge
                          key={skill.id}
                          variant="default"
                        >
                          {skill.name}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>

                  <CardFooter className="text-xs text-gray-400">
                    <div className="flex items-center gap-3">
                      {agent.capabilities.streaming && (
                        <span title="Streaming supported">Streaming</span>
                      )}
                      {agent.capabilities.pushNotifications && (
                        <span title="Push notifications supported">Push</span>
                      )}
                      <span>{new Date(agent.createdAt).toLocaleDateString()}</span>
                    </div>
                  </CardFooter>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
