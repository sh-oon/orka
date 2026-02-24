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
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
          data-test-id="settings-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-xl font-bold text-slate-900">일반 설정</h1>
      </div>

      <div className="rounded-2xl bg-white p-6 text-center text-sm text-slate-400">
        설정 화면은 준비 중입니다.
      </div>
    </div>
  );
}
