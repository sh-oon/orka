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
        <h1 className="text-xl font-bold text-foreground">일반 설정</h1>
      </div>

      <div className="rounded-2xl bg-background p-6 text-center text-sm text-muted-foreground">
        설정 화면은 준비 중입니다.
      </div>
    </div>
  );
}
