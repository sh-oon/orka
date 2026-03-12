import { Badge, Flex, Progress, Text } from '@orka/ui';
import { useMyUsage } from '@/queries/use-usage';

function usageColor(ratio: number): 'primary' | 'warning' | 'error' {
  if (ratio >= 0.9) return 'error';
  if (ratio >= 0.7) return 'warning';
  return 'primary';
}

export function UsageSummaryCard() {
  const { data: usage } = useMyUsage();

  if (!usage?.plan) return null;

  const dailyRatio = usage.dailyLimit > 0 ? usage.dailyCount / usage.dailyLimit : 0;
  const monthlyRatio = usage.monthlyLimit > 0 ? usage.monthlyCount / usage.monthlyLimit : 0;

  return (
    <div
      className="mb-4 rounded-2xl border border-border bg-card p-4"
      data-test-id="usage-summary-card"
    >
      <Flex
        align="center"
        gap={2}
        className="mb-3"
      >
        <Badge variant="outline">{usage.plan.name}</Badge>
        <Text
          as="span"
          typography="body-xs-regular"
          className="text-muted-foreground"
        >
          플랜
        </Text>
      </Flex>

      <div className="space-y-3">
        <div>
          <Flex
            justify="between"
            className="mb-1.5"
          >
            <Text
              as="span"
              typography="body-xs-regular"
              className="text-muted-foreground"
            >
              오늘 사용량
            </Text>
            <Text
              as="span"
              typography="body-xs-medium"
              className="tabular-nums"
            >
              {usage.dailyCount} / {usage.dailyLimit}
            </Text>
          </Flex>
          <Progress
            value={usage.dailyCount}
            max={usage.dailyLimit}
            size="sm"
            color={usageColor(dailyRatio)}
          />
        </div>

        <div>
          <Flex
            justify="between"
            className="mb-1.5"
          >
            <Text
              as="span"
              typography="body-xs-regular"
              className="text-muted-foreground"
            >
              이번 달 사용량
            </Text>
            <Text
              as="span"
              typography="body-xs-medium"
              className="tabular-nums"
            >
              {usage.monthlyCount} / {usage.monthlyLimit}
            </Text>
          </Flex>
          <Progress
            value={usage.monthlyCount}
            max={usage.monthlyLimit}
            size="sm"
            color={usageColor(monthlyRatio)}
          />
        </div>
      </div>
    </div>
  );
}
