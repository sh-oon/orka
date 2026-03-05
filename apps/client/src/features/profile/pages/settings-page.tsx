import { Text } from '@a2a/ui';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export function SettingsPage() {
  return (
    <div
      className="px-6"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 3rem)' }}
    >
      <div className="mb-6 flex items-center gap-3">
        <Link
          to="/profile"
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
          data-test-id="settings-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <Text
          as="h1"
          typography="title-md-bold"
        >
          일반 설정
        </Text>
      </div>

      <div className="rounded-2xl bg-background p-6 text-center">
        <Text
          typography="body-sm-regular"
          className="text-muted-foreground"
        >
          설정 화면은 준비 중입니다.
        </Text>
      </div>
    </div>
  );
}
