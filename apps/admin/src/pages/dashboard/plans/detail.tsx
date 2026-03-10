import { useMemo, useState } from 'react';
import { Badge, Button, Checkbox, Text, TextField, toast } from '@orka/ui';
import { useNavigate, useParams } from 'react-router-dom';
import { useAllAgents, useAssignAgents, usePlan, useUpdatePlan } from '@/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

export function PlanDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: plan } = usePlan(id!);
  const { data: agents } = useAllAgents();
  const updatePlan = useUpdatePlan(id!);
  const assignAgents = useAssignAgents(id!);

  const [form, setForm] = useState({
    name: plan.name,
    slug: plan.slug,
    description: plan.description,
    dailyLimit: plan.dailyLimit,
    monthlyLimit: plan.monthlyLimit,
    isDefault: plan.isDefault,
    isActive: plan.isActive,
    sortOrder: plan.sortOrder,
  });

  const assignedAgentIds = new Set(plan.agents.map((pa) => pa.agentId));
  const [selectedAgents, setSelectedAgents] = useState<Set<string>>(assignedAgentIds);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  const filteredAgents = useMemo(
    () => agents.filter((agent) => agent.name.toLowerCase().includes(search.toLowerCase())),
    [agents, search]
  );

  const toggleAgent = (agentId: string, checked: boolean) => {
    setSelectedAgents((prev) => {
      const next = new Set(prev);
      if (checked) {
        next.add(agentId);
      } else {
        next.delete(agentId);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    setSelectedAgents(new Set(agents.map((a) => a.id)));
  };

  const handleDeselectAll = () => {
    setSelectedAgents(new Set());
  };

  const handleUpdatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await updatePlan.mutateAsync(form);
      toast.success('Plan updated successfully');
      navigate('/dashboard/plans');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to update plan';
      setError(message);
      toast.error(message);
    }
  };

  const handleSaveAgents = async () => {
    try {
      await assignAgents.mutateAsync([...selectedAgents]);
      toast.success('Agent access saved successfully');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to assign agents';
      setError(message);
      toast.error(message);
    }
  };

  return (
    <section aria-label="Plan detail">
      <Text
        as="h1"
        typography="title-lg-bold"
        className="text-gray-900"
      >
        Edit Plan: {plan.name}
      </Text>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {/* Plan Form */}
        <Card>
          <CardHeader>
            <CardTitle>Plan Settings</CardTitle>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={handleUpdatePlan}
              className="space-y-4"
              data-test-id="edit-plan-form"
            >
              <TextField
                label="Name"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                required
              />

              <TextField
                label="Slug"
                value={form.slug}
                onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
                required
              />

              <TextField
                label="Description"
                value={form.description}
                onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              />

              <div className="grid grid-cols-2 gap-4">
                <TextField
                  label="Daily Limit"
                  type="number"
                  value={String(form.dailyLimit)}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      dailyLimit: Number(e.target.value),
                    }))
                  }
                  required
                />
                <TextField
                  label="Monthly Limit"
                  type="number"
                  value={String(form.monthlyLimit)}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      monthlyLimit: Number(e.target.value),
                    }))
                  }
                  required
                />
              </div>

              <TextField
                label="Sort Order"
                type="number"
                value={String(form.sortOrder)}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))
                }
              />

              <div className="flex gap-4">
                <Checkbox
                  label="Default"
                  checked={form.isDefault}
                  onCheckedChange={(checked) =>
                    setForm((prev) => ({ ...prev, isDefault: checked }))
                  }
                />
                <Checkbox
                  label="Active"
                  checked={form.isActive}
                  onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isActive: checked }))}
                />
              </div>

              {error && (
                <Text
                  as="p"
                  typography="body-sm-regular"
                  className="text-red-600"
                >
                  {error}
                </Text>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  disabled={updatePlan.isPending}
                >
                  {updatePlan.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => navigate('/dashboard/plans')}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Agent Assignment */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Agent Access</CardTitle>
              <Badge variant="secondary">{selectedAgents.size} selected</Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="mb-3 space-y-3">
              <TextField
                label="Search agents"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter by agent name..."
                data-test-id="agent-search-input"
              />
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleSelectAll}
                  data-test-id="select-all-agents"
                >
                  Select All
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleDeselectAll}
                  data-test-id="deselect-all-agents"
                >
                  Deselect All
                </Button>
              </div>
            </div>
            <div
              className="max-h-96 space-y-2 overflow-y-auto"
              data-test-id="plan-agents-list"
            >
              {filteredAgents.map((agent) => (
                <div
                  key={agent.id}
                  className="rounded-lg border border-gray-200 p-3 transition-colors hover:bg-gray-50"
                >
                  <Checkbox
                    label={agent.name}
                    description={agent.description}
                    checked={selectedAgents.has(agent.id)}
                    onCheckedChange={(checked) => toggleAgent(agent.id, checked)}
                  />
                  {agent.skills.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1 pl-6">
                      {agent.skills.map((skill) => (
                        <Badge
                          key={skill.id}
                          variant="secondary"
                        >
                          {skill.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              {filteredAgents.length === 0 && (
                <Text
                  as="p"
                  typography="body-sm-regular"
                  className="py-4 text-center text-gray-400"
                >
                  No agents found.
                </Text>
              )}
            </div>
            <Button
              variant="primary"
              size="sm"
              className="mt-4"
              onClick={handleSaveAgents}
              disabled={assignAgents.isPending}
              data-test-id="save-agents-button"
            >
              {assignAgents.isPending ? 'Saving...' : 'Save Agent Access'}
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
