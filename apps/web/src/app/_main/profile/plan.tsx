import { Flex, Spinner, Text } from '@orka/ui';
import { createFileRoute } from '@tanstack/react-router';
import { useMyUsage } from '@/queries';
import { PageHeader } from '@/shared/ui/page-header';
import { PageLayout } from '@/shared/ui/page-layout';

function UsageBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const color = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-primary';

  return (
    <div data-test-id={`usage-bar-${label}`}>
      <Flex
        align="center"
        justify="between"
      >
        <Text
          as="span"
          typography="body-sm-medium"
        >
          {label}
        </Text>
        <Text
          as="span"
          typography="body-sm-regular"
          className="tabular-nums text-muted-foreground"
        >
          {value.toLocaleString()} / {max.toLocaleString()}
        </Text>
      </Flex>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export const Route = createFileRoute('/_main/profile/plan')({
  component: PlanPage,
});

function PlanPage() {
  const { data: usage, isLoading } = useMyUsage();

  return (
    <PageLayout>
      {/* Header */}
      <PageHeader
        title="내 플랜"
        backHref="/profile"
        className="mb-6"
        data-test-id="plan-header"
      />

      {isLoading && (
        <Flex
          align="center"
          justify="center"
          className="py-20"
          data-test-id="plan-loading"
        >
          <Spinner size="lg" />
        </Flex>
      )}

      {usage && (
        <div className="space-y-6">
          {/* Current Plan Card */}
          <div
            className="rounded-2xl bg-gradient-to-br from-gradient-start to-gradient-end p-6 text-white shadow-lg"
            data-test-id="plan-card"
          >
            <Text
              as="p"
              typography="body-sm-medium"
              className="text-primary-foreground"
            >
              현재 플랜
            </Text>
            <Text
              as="h2"
              typography="title-lg-bold"
              className="mt-1"
            >
              {usage.plan?.name ?? 'Free'}
            </Text>
            <Text
              as="p"
              typography="body-sm-regular"
              className="mt-2 text-primary-foreground"
            >
              일일 {(usage.plan?.dailyLimit ?? usage.dailyLimit).toLocaleString()}회 · 월간{' '}
              {(usage.plan?.monthlyLimit ?? usage.monthlyLimit).toLocaleString()}회
            </Text>
          </div>

          {/* Usage */}
          <div
            className="space-y-4 rounded-2xl bg-background p-6"
            data-test-id="usage-section"
          >
            <Text
              as="h3"
              typography="body-sm-bold"
              className="uppercase tracking-wider text-muted-foreground"
            >
              사용량
            </Text>
            <UsageBar
              label="오늘"
              value={usage.dailyCount}
              max={usage.dailyLimit}
            />
            <UsageBar
              label="이번 달"
              value={usage.monthlyCount}
              max={usage.monthlyLimit}
            />
          </div>
        </div>
      )}
    </PageLayout>
  );
}
