import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useMyUsage } from '@/queries';

function UsageBar({ label, value, max }: { label: string; value: number; max: number }) {
  const pct = max > 0 ? Math.min((value / max) * 100, 100) : 0;
  const color = pct >= 90 ? 'bg-red-500' : pct >= 70 ? 'bg-amber-500' : 'bg-primary';

  return (
    <div data-test-id={`usage-bar-${label}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-sm tabular-nums text-muted-foreground">
          {value.toLocaleString()} / {max.toLocaleString()}
        </span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all duration-300 ${color}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function PlanPage() {
  const { data: usage, isLoading } = useMyUsage();

  return (
    <div
      className="px-6"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 3rem)' }}
    >
      {/* Header */}
      <div className="mb-6 flex items-center gap-3">
        <Link
          to="/profile"
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
          data-test-id="plan-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-foreground">내 플랜</h1>
      </div>

      {isLoading && (
        <div
          className="py-20 text-center text-muted-foreground"
          data-test-id="plan-loading"
        >
          Loading...
        </div>
      )}

      {usage && (
        <div className="space-y-6">
          {/* Current Plan Card */}
          <div
            className="rounded-2xl bg-gradient-to-br from-gradient-start to-gradient-end p-6 text-white shadow-lg"
            data-test-id="plan-card"
          >
            <p className="text-sm font-medium text-primary-foreground">현재 플랜</p>
            <h2 className="mt-1 text-2xl font-bold">{usage.plan?.name ?? 'No Plan'}</h2>
            {usage.plan && (
              <p className="mt-2 text-sm text-primary-foreground">
                일일 {usage.plan.dailyLimit.toLocaleString()}회 · 월간{' '}
                {usage.plan.monthlyLimit.toLocaleString()}회
              </p>
            )}
          </div>

          {/* Usage */}
          {usage.plan && (
            <div
              className="space-y-4 rounded-2xl bg-background p-6"
              data-test-id="usage-section"
            >
              <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground">
                사용량
              </h3>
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
          )}
        </div>
      )}
    </div>
  );
}
