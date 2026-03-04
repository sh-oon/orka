import { Suspense, useState } from 'react';
import {
  Badge,
  Button,
  Progress,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  Text,
} from '@a2a/ui';
import { useChangeUserPlan, usePlans, useUsers } from '@/queries';

function PlanSelector({ userId, currentPlanId }: { userId: string; currentPlanId: string | null }) {
  const { data: plans } = usePlans();
  const changeUserPlan = useChangeUserPlan();

  const handleChange = (planId: string) => {
    if (planId !== currentPlanId) {
      changeUserPlan.mutate({ userId, planId });
    }
  };

  return (
    <SelectGroup
      value={currentPlanId ?? ''}
      onValueChange={handleChange}
      selectSize="sm"
      disabled={changeUserPlan.isPending}
    >
      <SelectTrigger
        placeholder="Select plan"
        data-test-id={`user-plan-select-${userId}`}
      />
      <SelectContent>
        {plans.map((plan) => (
          <SelectItem
            key={plan.id}
            value={plan.id}
          >
            {plan.name}
          </SelectItem>
        ))}
      </SelectContent>
    </SelectGroup>
  );
}

function UsersTable() {
  const [page, setPage] = useState(1);
  const { data } = useUsers(page);

  return (
    <>
      <div
        className="overflow-hidden rounded-lg border border-gray-200 bg-white"
        data-test-id="users-table"
      >
        <table className="w-full text-left text-sm">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-6 py-3 font-medium text-gray-500">Email</th>
              <th className="px-6 py-3 font-medium text-gray-500">Name</th>
              <th className="px-6 py-3 font-medium text-gray-500">Plan</th>
              <th className="px-6 py-3 font-medium text-gray-500">Change Plan</th>
              <th className="px-6 py-3 font-medium text-gray-500">Joined</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {data.data.map((user) => (
              <tr
                key={user.id}
                className="hover:bg-gray-50"
                data-test-id={`user-row-${user.id}`}
              >
                <td className="px-6 py-4 font-medium text-gray-900">{user.email}</td>
                <td className="px-6 py-4 text-gray-500">{user.name ?? '-'}</td>
                <td className="px-6 py-4">
                  {user.plan ? (
                    <Badge variant="secondary">{user.plan.name}</Badge>
                  ) : (
                    <Text
                      as="span"
                      typography="text-sm-regular"
                      className="text-gray-400"
                    >
                      None
                    </Text>
                  )}
                </td>
                <td className="px-6 py-4">
                  <Suspense
                    fallback={
                      <Text
                        as="span"
                        typography="text-xs-regular"
                        className="text-gray-400"
                      >
                        Loading...
                      </Text>
                    }
                  >
                    <PlanSelector
                      userId={user.id}
                      currentPlanId={user.plan?.id ?? null}
                    />
                  </Suspense>
                </td>
                <td className="px-6 py-4 text-gray-500">
                  {new Date(user.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {data.total > data.limit && (
        <div className="mt-4 flex items-center justify-between">
          <Text
            as="p"
            typography="text-sm-regular"
            className="text-gray-500"
          >
            Showing {(page - 1) * data.limit + 1}-{Math.min(page * data.limit, data.total)} of{' '}
            {data.total}
          </Text>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={page * data.limit >= data.total}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </>
  );
}

export function UsersPage() {
  return (
    <section aria-label="User management">
      <Text
        as="h1"
        typography="title-lg-bold"
        className="text-gray-900"
      >
        Users
      </Text>

      <div className="mt-6">
        <UsersTable />
      </div>
    </section>
  );
}
