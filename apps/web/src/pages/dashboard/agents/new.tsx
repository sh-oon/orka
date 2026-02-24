import { type FormEvent, useState } from 'react';
import { Button, toast } from '@a2a/ui';
import { useNavigate } from 'react-router-dom';
import { api } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { LabeledInput } from '@/shared/ui/labeled-input';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface SkillInput {
  id: string;
  name: string;
  description: string;
}

interface CreateAgentPayload {
  name: string;
  description: string;
  url: string;
  version: string;
  capabilities: {
    streaming: boolean;
    pushNotifications: boolean;
    stateTransitionHistory: boolean;
  };
  skills: Array<{
    name: string;
    description: string;
    tags: string[];
    examples: string[];
  }>;
  defaultInputModes: string[];
  defaultOutputModes: string[];
  authentication: {
    schemes: string[];
  };
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function NewAgentPage() {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [url, setUrl] = useState('');
  const [version, setVersion] = useState('1.0.0');
  const [streaming, setStreaming] = useState(false);
  const [pushNotifications, setPushNotifications] = useState(false);
  const [stateTransitionHistory, setStateTransitionHistory] = useState(false);

  const [skills, setSkills] = useState<SkillInput[]>([
    { id: crypto.randomUUID(), name: '', description: '' },
  ]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function addSkill() {
    setSkills((prev) => [...prev, { id: crypto.randomUUID(), name: '', description: '' }]);
  }

  function removeSkill(index: number) {
    setSkills((prev) => prev.filter((_, i) => i !== index));
  }

  function updateSkill(index: number, field: keyof SkillInput, value: string) {
    setSkills((prev) => prev.map((s, i) => (i === index ? { ...s, [field]: value } : s)));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const validSkills = skills.filter((s) => s.name.trim() !== '');

    const payload: CreateAgentPayload = {
      name: name.trim(),
      description: description.trim(),
      url: url.trim(),
      version: version.trim(),
      capabilities: {
        streaming,
        pushNotifications,
        stateTransitionHistory,
      },
      skills: validSkills.map((s) => ({
        name: s.name.trim(),
        description: s.description.trim(),
        tags: [],
        examples: [],
      })),
      defaultInputModes: ['text/plain'],
      defaultOutputModes: ['text/plain'],
      authentication: {
        schemes: ['Bearer'],
      },
    };

    try {
      await api('/api/agents', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      toast.success('Agent created successfully');
      navigate('/dashboard/agents');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to create agent';
      setError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section aria-label="Create new agent">
      <h1 className="text-2xl font-bold text-gray-900">Create Agent</h1>

      {error && (
        <div
          role="alert"
          data-test-id="new-agent-error"
          className="mt-4 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 space-y-6"
        data-test-id="create-agent-form"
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
              placeholder="My Agent"
              required
              data-test-id="new-agent-name"
            />
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="new-agent-description"
                className="text-sm font-medium text-gray-700"
              >
                Description
              </label>
              <textarea
                id="new-agent-description"
                className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm placeholder:text-gray-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What does this agent do?"
                required
                data-test-id="new-agent-description"
              />
            </div>
            <LabeledInput
              label="URL"
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://my-agent.example.com"
              required
              data-test-id="new-agent-url"
            />
            <LabeledInput
              label="Version"
              value={version}
              onChange={(e) => setVersion(e.target.value)}
              placeholder="1.0.0"
              required
              data-test-id="new-agent-version"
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
                data-test-id="new-agent-streaming"
              />
              Streaming
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={pushNotifications}
                onChange={(e) => setPushNotifications(e.target.checked)}
                className="rounded border-gray-300"
                data-test-id="new-agent-push-notifications"
              />
              Push Notifications
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={stateTransitionHistory}
                onChange={(e) => setStateTransitionHistory(e.target.checked)}
                className="rounded border-gray-300"
                data-test-id="new-agent-state-history"
              />
              State Transition History
            </label>
          </CardContent>
        </Card>

        {/* Skills */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Skills</CardTitle>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addSkill}
                data-test-id="new-agent-add-skill"
              >
                Add Skill
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {skills.map((skill, index) => (
              <fieldset
                key={skill.id}
                className="rounded-md border border-gray-200 p-4"
              >
                <legend className="px-1 text-sm font-medium text-gray-600">
                  Skill {index + 1}
                </legend>
                <div className="space-y-3">
                  <LabeledInput
                    label="Skill Name"
                    value={skill.name}
                    onChange={(e) => updateSkill(index, 'name', e.target.value)}
                    placeholder="e.g. Summarize Text"
                    data-test-id={`new-agent-skill-name-${index}`}
                  />
                  <LabeledInput
                    label="Skill Description"
                    value={skill.description}
                    onChange={(e) => updateSkill(index, 'description', e.target.value)}
                    placeholder="What does this skill do?"
                    data-test-id={`new-agent-skill-description-${index}`}
                  />
                  {skills.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeSkill(index)}
                      data-test-id={`new-agent-remove-skill-${index}`}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </fieldset>
            ))}
          </CardContent>
        </Card>

        {/* Submit */}
        <div className="flex items-center gap-3">
          <Button
            type="submit"
            disabled={isSubmitting}
            data-test-id="new-agent-submit"
          >
            {isSubmitting ? 'Creating...' : 'Create Agent'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/dashboard/agents')}
            data-test-id="new-agent-cancel"
          >
            Cancel
          </Button>
        </div>
      </form>
    </section>
  );
}
