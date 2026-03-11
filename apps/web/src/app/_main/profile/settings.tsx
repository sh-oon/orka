import { Text } from '@orka/ui';
import { createFileRoute } from '@tanstack/react-router';
import { PageHeader } from '@/shared/ui/page-header';
import { PageLayout } from '@/shared/ui/page-layout';

export const Route = createFileRoute('/_main/profile/settings')({
  component: SettingsPage,
});

function SettingsPage() {
  return (
    <PageLayout>
      <PageHeader
        title="일반 설정"
        backHref="/profile"
        className="mb-6"
        data-test-id="settings-header"
      />

      <div className="rounded-2xl bg-background p-6 text-center">
        <Text
          typography="body-sm-regular"
          className="text-muted-foreground"
        >
          설정 화면은 준비 중입니다.
        </Text>
      </div>
    </PageLayout>
  );
}
