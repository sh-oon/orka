import { Bell, CreditCard, HelpCircle, LogOut, Settings, Shield } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth';
import { ProfileMenuItem } from '../components/profile-menu-item';

export function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const displayName = user?.name || user?.email?.split('@')[0] || '사용자';
  const initials = displayName.slice(0, 2).toUpperCase();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div
      className="px-6"
      style={{ paddingTop: 'max(env(safe-area-inset-top, 0px), 3rem)' }}
    >
      {/* Profile header */}
      <div
        className="mb-8 flex items-center gap-4"
        data-test-id="profile-header"
      >
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-gradient-start to-gradient-end text-xl font-bold text-white shadow-lg">
          {initials}
        </div>
        <div>
          <h1 className="text-xl font-bold text-foreground">{displayName}</h1>
          <p className="text-sm text-muted-foreground">{user?.email}</p>
        </div>
      </div>

      {/* Menu sections */}
      <section className="space-y-2">
        <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          설정
        </h2>
        <ProfileMenuItem
          to="/profile/plan"
          icon={CreditCard}
          label="내 플랜"
          description="요금제, 사용량"
        />
        <ProfileMenuItem
          to="/profile/settings"
          icon={Settings}
          label="일반 설정"
          description="앱 설정, 테마"
        />
        <ProfileMenuItem
          to="/profile/notifications"
          icon={Bell}
          label="알림 설정"
          description="푸시 알림, 이메일"
        />
        <ProfileMenuItem
          to="/profile/privacy"
          icon={Shield}
          label="보안 및 개인정보"
          description="비밀번호, 데이터"
        />
      </section>

      <section className="mt-6 space-y-2">
        <h2 className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          지원
        </h2>
        <ProfileMenuItem
          to="/profile/help"
          icon={HelpCircle}
          label="도움말"
          description="FAQ, 문의하기"
        />
      </section>

      <section className="mt-6 space-y-2">
        <ProfileMenuItem
          icon={LogOut}
          label="로그아웃"
          onClick={handleLogout}
          destructive
        />
      </section>

      <p className="mt-8 pb-4 text-center text-[10px] text-muted-foreground">A2A Platform v0.0.1</p>
    </div>
  );
}
