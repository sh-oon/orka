import { useCallback, useEffect, useState } from 'react';
import type { AgentCapabilities, AgentSkill, Task } from '@a2a/types';
import { Badge } from '@a2a/ui';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { Card, CardContent } from '@/shared/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table';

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

const stateVariant: Record<string, 'default' | 'success' | 'warning' | 'destructive' | 'secondary'> = {
  submitted: 'secondary',
  working: 'warning',
  'input-required': 'warning',
  completed: 'success',
  canceled: 'default',
  failed: 'destructive',
  unknown: 'default',
};

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TasksPage() {
  const [agents, setAgents] = useState<AgentRecord[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoadingAgents, setIsLoadingAgents] = useState(true);
  const [isLoadingTasks, setIsLoadingTasks] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load agents list
  useEffect(() => {
    let cancelled = false;

    api<AgentRecord[]>('/api/agents')
      .then((data) => {
        if (cancelled) return;
        setAgents(data);
        if (data.length > 0) {
          setSelectedAgentId(data[0].id);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load agents');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingAgents(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Load tasks for selected agent
  const loadTasks = useCallback(async (agentId: string) => {
    if (!agentId) return;
    setIsLoadingTasks(true);
    setError(null);

    try {
      const data = await api<Task[]>(`/api/tasks/agent/${agentId}`);
      // Sort by timestamp descending
      data.sort((a, b) => {
        const ta = new Date(a.status.timestamp).getTime();
        const tb = new Date(b.status.timestamp).getTime();
        return tb - ta;
      });
      setTasks(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
      setTasks([]);
    } finally {
      setIsLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    if (selectedAgentId) {
      loadTasks(selectedAgentId);
    }
  }, [selectedAgentId, loadTasks]);

  if (isLoadingAgents) {
    return (
      <div
        className="flex items-center justify-center py-20 text-gray-500"
        data-test-id="tasks-loading"
      >
        Loading...
      </div>
    );
  }

  return (
    <section aria-label="Tasks">
      <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
      <p className="mt-1 text-sm text-gray-500">View and manage tasks across your agents</p>

      {/* Agent selector */}
      <div className="mt-6">
        <label
          htmlFor="agent-select"
          className="mb-1.5 block text-sm font-medium text-gray-700"
        >
          Select Agent
        </label>
        <select
          id="agent-select"
          value={selectedAgentId}
          onChange={(e) => setSelectedAgentId(e.target.value)}
          className="w-full max-w-sm rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
          data-test-id="tasks-agent-select"
        >
          {agents.length === 0 && <option value="">No agents available</option>}
          {agents.map((agent) => (
            <option
              key={agent.id}
              value={agent.id}
            >
              {agent.name}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-md border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700"
          data-test-id="tasks-error"
        >
          {error}
        </div>
      )}

      {/* Tasks table */}
      <div className="mt-6">
        {isLoadingTasks ? (
          <div
            className="flex items-center justify-center py-12 text-gray-500"
            data-test-id="tasks-table-loading"
          >
            Loading tasks...
          </div>
        ) : tasks.length === 0 ? (
          <div
            className="rounded-md border border-dashed border-gray-300 px-6 py-16 text-center text-sm text-gray-500"
            data-test-id="tasks-empty"
          >
            No tasks found for this agent.
          </div>
        ) : (
          <Card>
            <CardContent className="p-0">
              <Table data-test-id="tasks-table">
                <TableHeader>
                  <TableRow>
                    <TableHead>Task ID</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Messages</TableHead>
                    <TableHead>Artifacts</TableHead>
                    <TableHead>Created</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {tasks.map((task) => (
                    <TableRow
                      key={task.id}
                      data-test-id={`task-row-${task.id}`}
                    >
                      <TableCell>
                        <Link
                          to={`/dashboard/tasks/${task.id}`}
                          className="font-mono text-xs text-blue-600 hover:text-blue-500"
                          data-test-id={`task-link-${task.id}`}
                        >
                          {task.id.length > 16 ? `${task.id.slice(0, 16)}...` : task.id}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={stateVariant[task.status.state] ?? 'default'}
                          data-test-id="task-state-badge"
                        >
                          {task.status.state}
                        </Badge>
                      </TableCell>
                      <TableCell>{task.history?.length ?? 0}</TableCell>
                      <TableCell>{task.artifacts?.length ?? 0}</TableCell>
                      <TableCell className="text-xs text-gray-500">
                        {new Date(task.status.timestamp).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}
      </div>
    </section>
  );
}
