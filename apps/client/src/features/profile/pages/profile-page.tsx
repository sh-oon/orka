import { Flex, Text } from '@a2a/ui';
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
      <Flex
        align="center"
        gap={4}
        className="mb-8"
        data-test-id="profile-header"
      >
        <Flex
          align="center"
          justify="center"
          className="h-16 w-16 rounded-full bg-gradient-to-tr from-gradient-start to-gradient-end text-xl font-bold text-white shadow-lg"
        >
          {initials}
        </Flex>
        <div>
          <Text
            as="h1"
            typography="title-md-bold"
          >
            {displayName}
          </Text>
          <Text
            as="p"
            typography="body-sm-regular"
            className="text-muted-foreground"
          >
            {user?.email}
          </Text>
        </div>
      </Flex>

      {/* Menu sections */}
      <section className="space-y-2">
        <Text
          as="h2"
          typography="body-xs-bold"
          className="mb-2 px-1 uppercase tracking-wider text-muted-foreground"
        >
          설정
        </Text>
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
        <Text
          as="h2"
          typography="body-xs-bold"
          className="mb-2 px-1 uppercase tracking-wider text-muted-foreground"
        >
          지원
        </Text>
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

      <Text
        as="p"
        typography="body-xs-regular"
        align="center"
        className="mt-8 pb-4 text-muted-foreground"
      >
        A2A Platform v0.0.1
      </Text>
    </div>
  );
}
