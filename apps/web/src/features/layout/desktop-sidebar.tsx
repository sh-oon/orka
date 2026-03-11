import { Flex, Text } from '@orka/ui';
import { cn } from '@orka/utils';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import { Activity, Home, LogOut, MessageSquare, Settings, Store } from 'lucide-react';
import { useAuthStore } from '@/stores/auth';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  matchPrefix?: boolean;
}

const navItems: NavItem[] = [
  { href: '/', label: '홈', icon: Home },
  { href: '/chat', label: '채팅', icon: MessageSquare, matchPrefix: true },
  { href: '/activity', label: '활동', icon: Activity, matchPrefix: true },
  { href: '/store', label: '에이전트 스토어', icon: Store, matchPrefix: true },
];

export function DesktopSidebar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const isActive = (item: NavItem) => {
    if (item.href === '/') return pathname === '/';
    return item.matchPrefix ? pathname.startsWith(item.href) : pathname === item.href;
  };

  const displayName = user?.name || user?.email?.split('@')[0] || '';
  const initials = displayName ? displayName.slice(0, 2).toUpperCase() : '?';

  const handleLogout = async () => {
    await logout();
    navigate({ to: '/login' });
  };

  return (
    <aside
      className="hidden lg:flex flex-col h-full w-[260px] shrink-0 border-r border-border bg-surface"
      data-test-id="desktop-sidebar"
    >
      {/* Logo */}
      <div className="shrink-0 px-5 pt-6 pb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2"
        >
          <img
            src="/icon.png"
            alt="Orka"
            className="h-8 w-8 rounded-xl"
          />
          <Text
            as="span"
            typography="title-sm-bold"
          >
            Orka
          </Text>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <li key={item.href}>
                <Link
                  to={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    active
                      ? 'bg-primary/8 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                  data-test-id={`sidebar-nav-${item.label}`}
                >
                  <item.icon size={18} />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* User section */}
      <div className="shrink-0 border-t border-border p-3">
        {user ? (
          <Flex
            direction="column"
            gap={1}
          >
            <Link
              to="/profile"
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors',
                pathname.startsWith('/profile')
                  ? 'bg-primary/8 text-primary'
                  : 'text-foreground hover:bg-muted'
              )}
              data-test-id="sidebar-profile"
            >
              <Flex
                align="center"
                justify="center"
                className="h-8 w-8 shrink-0 rounded-full bg-gradient-to-br from-primary to-primary/70 text-xs font-bold text-white"
              >
                {initials}
              </Flex>
              <div className="min-w-0 flex-1">
                <Text
                  as="p"
                  typography="body-sm-medium"
                  className="truncate"
                >
                  {displayName}
                </Text>
                <Text
                  as="p"
                  typography="body-xs-regular"
                  className="truncate text-muted-foreground"
                >
                  {user.email}
                </Text>
              </div>
            </Link>
            <Flex
              gap={1}
              className="px-1"
            >
              <button
                type="button"
                onClick={() => navigate({ to: '/profile/settings' })}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="설정"
              >
                <Settings size={14} />
                설정
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                aria-label="로그아웃"
              >
                <LogOut size={14} />
                로그아웃
              </button>
            </Flex>
          </Flex>
        ) : (
          <Link
            to="/login"
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/90"
            data-test-id="sidebar-login"
          >
            로그인
          </Link>
        )}
      </div>
    </aside>
  );
}
