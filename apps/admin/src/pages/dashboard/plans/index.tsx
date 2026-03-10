import { useState } from 'react';
import {
  Badge,
  Button,
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Text,
} from '@orka/ui';
import { Link } from 'react-router-dom';
import { useDeletePlan, usePlans } from '@/queries';
import { Card, CardContent, CardHeader } from '@/shared/ui/card';

interface DeleteTarget {
  id: string;
  name: string;
}

export function PlansPage() {
  const { data: plans } = usePlans();
  const deletePlan = useDeletePlan();
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget | null>(null);

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    deletePlan.mutate(deleteTarget.id);
    setDeleteTarget(null);
  };

  return (
    <section aria-label="Plans management">
      <div className="flex items-center justify-between">
        <Text
          as="h1"
          typography="title-lg-bold"
          className="text-gray-900"
        >
          Plans
        </Text>
        <Link to="/dashboard/plans/create">
          <Button
            variant="primary"
            size="sm"
            data-test-id="create-plan-button"
          >
            Create Plan
          </Button>
        </Link>
      </div>

      <div
        className="mt-6 overflow-hidden rounded-lg border border-gray-200 bg-white"
        data-test-id="plans-table"
      >
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-6 py-3 font-medium text-gray-500">Name</th>
              <th className="px-6 py-3 font-medium text-gray-500">Slug</th>
              <th className="px-6 py-3 font-medium text-gray-500">Daily Limit</th>
              <th className="px-6 py-3 font-medium text-gray-500">Monthly Limit</th>
              <th className="px-6 py-3 font-medium text-gray-500">Agents</th>
              <th className="px-6 py-3 font-medium text-gray-500">Users</th>
              <th className="px-6 py-3 font-medium text-gray-500">Status</th>
              <th className="px-6 py-3 font-medium text-gray-500">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {plans.map((plan) => (
              <tr
                key={plan.id}
                className="hover:bg-gray-50"
                data-test-id={`plan-row-${plan.slug}`}
              >
                <td className="px-6 py-4 font-medium text-gray-900">
                  <div className="flex items-center gap-2">
                    {plan.name}
                    {plan.isDefault && <Badge variant="secondary">Default</Badge>}
                  </div>
                </td>
                <td className="px-6 py-4 text-gray-500">{plan.slug}</td>
                <td className="px-6 py-4 text-gray-500">{plan.dailyLimit.toLocaleString()}</td>
                <td className="px-6 py-4 text-gray-500">{plan.monthlyLimit.toLocaleString()}</td>
                <td className="px-6 py-4 text-gray-500">{plan._count?.agents ?? 0}</td>
                <td className="px-6 py-4 text-gray-500">{plan._count?.users ?? 0}</td>
                <td className="px-6 py-4">
                  <Badge variant={plan.isActive ? 'success' : 'default'}>
                    {plan.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <Link to={`/dashboard/plans/${plan.id}`}>
                      <Button
                        variant="ghost"
                        size="sm"
                      >
                        Edit
                      </Button>
                    </Link>
                    {!plan.isDefault && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeleteTarget({ id: plan.id, name: plan.name })}
                        data-test-id={`plan-delete-${plan.slug}`}
                      >
                        Delete
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {plans.length === 0 && (
          <Card>
            <CardHeader>
              <CardContent>
                <Text
                  as="p"
                  typography="body-sm-regular"
                  className="py-8 text-center text-gray-400"
                >
                  No plans yet. Create your first plan.
                </Text>
              </CardContent>
            </CardHeader>
          </Card>
        )}
      </div>

      <Dialog
        isOpen={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
      >
        <DialogHeader>
          <DialogTitle>Delete Plan</DialogTitle>
          <DialogDescription>
            &quot;{deleteTarget?.name}&quot; 플랜을 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setDeleteTarget(null)}
            data-test-id="plan-delete-cancel"
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            disabled={deletePlan.isPending}
            onClick={handleDeleteConfirm}
            data-test-id="plan-delete-confirm"
          >
            {deletePlan.isPending ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogFooter>
      </Dialog>
    </section>
  );
}
