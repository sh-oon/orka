import { useState } from 'react';
import { Button, Checkbox, Text, TextField } from '@orka/ui';
import { useNavigate } from 'react-router-dom';
import { useCreatePlan } from '@/queries';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';

export function CreatePlanPage() {
  const navigate = useNavigate();
  const createPlan = useCreatePlan();
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    dailyLimit: 20,
    monthlyLimit: 200,
    isDefault: false,
    sortOrder: 0,
  });
  const [error, setError] = useState('');

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setForm((prev) => ({
      ...prev,
      name: value,
      slug: value
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, ''),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await createPlan.mutateAsync(form);
      navigate('/dashboard/plans');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create plan');
    }
  };

  return (
    <section aria-label="Create plan">
      <Text
        as="h1"
        typography="title-lg-bold"
        className="text-gray-900"
      >
        Create Plan
      </Text>

      <Card className="mt-6 max-w-2xl">
        <CardHeader>
          <CardTitle>Plan Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={handleSubmit}
            className="space-y-4"
            data-test-id="create-plan-form"
          >
            <TextField
              label="Name"
              value={form.name}
              onChange={handleNameChange}
              placeholder="e.g. Pro"
              required
              data-test-id="plan-name-input"
            />

            <TextField
              label="Slug"
              value={form.slug}
              onChange={(e) => setForm((prev) => ({ ...prev, slug: e.target.value }))}
              placeholder="e.g. pro"
              required
              data-test-id="plan-slug-input"
            />

            <TextField
              label="Description"
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              placeholder="Plan description"
              data-test-id="plan-description-input"
            />

            <div className="grid grid-cols-2 gap-4">
              <TextField
                label="Daily Limit"
                type="number"
                value={String(form.dailyLimit)}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, dailyLimit: Number(e.target.value) }))
                }
                required
                data-test-id="plan-daily-limit-input"
              />
              <TextField
                label="Monthly Limit"
                type="number"
                value={String(form.monthlyLimit)}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, monthlyLimit: Number(e.target.value) }))
                }
                required
                data-test-id="plan-monthly-limit-input"
              />
            </div>

            <TextField
              label="Sort Order"
              type="number"
              value={String(form.sortOrder)}
              onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: Number(e.target.value) }))}
              data-test-id="plan-sort-order-input"
            />

            <Checkbox
              label="Set as default plan for new users"
              checked={form.isDefault}
              onCheckedChange={(checked) => setForm((prev) => ({ ...prev, isDefault: checked }))}
              data-test-id="plan-default-checkbox"
            />

            {error && (
              <Text
                as="p"
                typography="body-sm-regular"
                className="text-red-600"
                data-test-id="plan-form-error"
              >
                {error}
              </Text>
            )}

            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                variant="primary"
                disabled={createPlan.isPending}
                data-test-id="plan-submit-button"
              >
                {createPlan.isPending ? 'Creating...' : 'Create Plan'}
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
    </section>
  );
}
