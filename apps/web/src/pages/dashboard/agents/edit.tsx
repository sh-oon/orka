import { type FormEvent, useEffect, useState } from 'react';
import type { AgentCapabilities, AgentSkill } from '@a2a/types';
import { Button, toast } from '@a2a/ui';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { LabeledInput } from '@/shared/ui/labeled-input';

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
  authentication: { schemes: string[]; credentials?: string };
  defaultInputModes: string[];
  defaultOutputModes: string[];
  createdAt: string;
}

interface UpdateAgentPayload {
  name: string;
  description: string;
  url: string;
  version: string;
  capabilities: {
    streaming: boolean;
    pushNotifications: boolean;
    stateTransitionHistory: boolean;
  };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function EditAgentPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [version, setVersion] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [stateTransitionHistory, setStateTransitionHistory] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    api<AgentRecord>(`/api/agents/${id}`)
      .then((agent) => {
        if (cancelled) return;
        setName(agent.name);
        setDescription(agent.description);
        setUrl(agent.url);
        setVersion(agent.version);
        setStreaming(agent.capabilities.streaming);
        setPushNotifications(agent.capabilities.pushNotifications);
        setStateTransitionHistory(agent.capabilities.stateTransitionHistory);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load agent');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const payload: UpdateAgentPayload = {
      name: name.trim(),
      description: description.trim(),
      url: url.trim(),
      version: version.trim(),
      capabilities: {
        streaming,
        pushNotifications,
        stateTransitionHistory,
      },
    };

    try {
      await api(`/api/agents/${id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      toast.success('Agent updated successfully');
      navigate(`/dashboard/agents/${id}`);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update agent';
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-20 text-gray-500"
        data-test-id="edit-agent-loading"
      >
        Loading agent...
      </div>
    );
  }

  if (error && !name) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700"
        data-test-id="edit-agent-error"
      >
        {error}
      </div>
    );
  }

  return (
    <section aria-label="Edit agent">
      <nav
        aria-label="Breadcrumb"
        className="mb-4"
      >
        <ol className="flex items-center gap-1 text-sm text-gray-500">
          <li>
            <Link
              to="/dashboard/agents"
              className="hover:text-gray-700"
            >
              Agents
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link
              to={`/dashboard/agents/${id}`}
              className="hover:text-gray-700"
            >
              {name || 'Agent'}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="text-gray-900">Edit</li>
        </ol>
      </nav>

      <h1 className="text-2xl font-bold text-gray-900">Edit Agent</h1>

      {error && (
        <div
          role="alert"
          data-test-id="edit-agent-submit-error"
          className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-6"
        data-test-id="edit-agent-form"
      >
        {/* Basic info */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <LabeledInput
              label="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              data-test-id="edit-agent-name"
            />
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-agent-description"
                className="text-sm font-medium text-gray-700"
              >
                Description
              </label>
              <textarea
                id="edit-agent-description"
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                data-test-id="edit-agent-description"
              />
            </div>
            <LabeledInput
              label="URL"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              data-test-id="edit-agent-url"
            />
            <LabeledInput
              label="Version"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              required
              data-test-id="edit-agent-version"
            />
          </CardContent>
        </Card>

        {/* Capabilities */}
        <Card>
          <CardHeader>
            <CardTitle>Capabilities</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={streaming}
                onChange={(e) => setStreaming(e.target.checked)}
                className="rounded border-gray-300"
                data-test-id="edit-agent-streaming"
              />
              Streaming (SSE)
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={pushNotifications}
                onChange={(e) => setPushNotifications(e.target.checked)}
                className="rounded border-gray-300"
                data-test-id="edit-agent-push-notifications"
              />
              Push Notifications
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={stateTransitionHistory}
                onChange={(e) => setStateTransitionHistory(e.target.checked)}
                className="rounded border-gray-300"
                data-test-id="edit-agent-state-history"
              />
              State Transition History
            </label>
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex items-center gap-3">
          <Button
            type="submit"
            disabled={isSubmitting}
            data-test-id="edit-agent-submit"
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate(`/dashboard/agents/${id}`)}
            data-test-id="edit-agent-cancel"
          >
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}
