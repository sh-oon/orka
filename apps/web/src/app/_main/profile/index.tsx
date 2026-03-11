import { Flex, Text } from '@orka/ui';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { Bell, CreditCard, HelpCircle, LogIn, LogOut, Settings, Shield } from 'lucide-react';
import { ProfileMenuItem } from '@/features/profile/profile-menu-item';
import { PageLayout } from '@/shared/ui/page-layout';
import { useAuthStore } from '@/stores/auth';

export const Route = createFileRoute('/_main/profile/')({
  component: ProfilePage,
});

function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate({ to: '/login' });
  };

  if (!user) {
    return (
      <PageLayout>
        <Flex
          direction="column"
          align="center"
          justify="center"
          className="min-h-[60vh]"
        >
          <Flex
            align="center"
            justify="center"
            className="mb-4 h-16 w-16 rounded-full bg-muted"
          >
            <LogIn
              size={28}
              className="text-muted-foreground"
            />
          </Flex>
          <Text
            as="h1"
            typography="title-md-bold"
            className="mb-2"
          >
            로그인이 필요해요
          </Text>
          <Text
            as="p"
            typography="body-sm-regular"
            className="mb-6 text-center text-muted-foreground"
          >
            프로필, 플랜 관리 등 모든 기능을
            <br />
            이용하려면 로그인해주세요.
          </Text>
          <Link
            to="/login"
            search={{ redirect: '/profile' }}
            className="inline-flex h-11 items-center justify-center rounded-full bg-button-primary px-8 text-sm font-medium text-white shadow-md"
            data-test-id="profile-login-cta"
          >
            로그인하기
          </Link>
        </Flex>
      </PageLayout>
    );
  }

  const displayName = user.name || user.email?.split('@')[0] || '사용자';
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <PageLayout>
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
      <Flex
        direction="column"
        gap={2}
      >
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
      </Flex>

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
    </PageLayout>
  );
}
