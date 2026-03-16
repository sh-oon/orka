import { Flex, Text, Tooltip } from '@orka/ui';
import { cn } from '@orka/utils';
import { Link, useLocation, useNavigate } from '@tanstack/react-router';
import {
  Activity,
  ChevronsLeft,
  ChevronsRight,
  Home,
  LogOut,
  MessageSquare,
  Settings,
  Store,
} from 'lucide-react';
import { useAuthStore } from '@/stores/auth';
import { useSidebarStore } from '@/stores/sidebar';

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
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggle = useSidebarStore((s) => s.toggle);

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
      className={cn(
        'hidden lg:flex flex-col h-full shrink-0 border-r border-border bg-surface transition-[width] duration-200',
        collapsed ? 'w-[68px]' : 'w-[260px]'
      )}
      data-test-id="desktop-sidebar"
    >
      {/* Logo + Toggle */}
      <div className="shrink-0 px-3 pt-6 pb-4">
        <Flex
          align="center"
          justify={collapsed ? 'center' : 'between'}
        >
          <Link
            to="/"
            className={cn('inline-flex items-center gap-2', collapsed && 'justify-center')}
          >
            <img
              src="/icon.png"
              alt="Orka"
              className="h-8 w-8 rounded-xl shrink-0"
            />
            {!collapsed && (
              <Text
                as="span"
                typography="title-sm-bold"
              >
                Orka
              </Text>
            )}
          </Link>
          {!collapsed && (
            <button
              type="button"
              onClick={toggle}
              className="flex items-center justify-center rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              aria-label="사이드바 접기"
              data-test-id="sidebar-collapse-btn"
            >
              <ChevronsLeft size={16} />
            </button>
          )}
        </Flex>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const active = isActive(item);
            const linkContent = (
              <Link
                to={item.href}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  collapsed && 'justify-center px-0',
                  active
                    ? 'bg-primary/8 text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                )}
                data-test-id={`sidebar-nav-${item.label}`}
              >
                <item.icon
                  size={18}
                  className="shrink-0"
                />
                {!collapsed && item.label}
              </Link>
            );

            return (
              <li key={item.href}>
                {collapsed ? (
                  <Tooltip
                    content={item.label}
                    side="right"
                  >
                    {linkContent}
                  </Tooltip>
                ) : (
                  linkContent
                )}
              </li>
            );
          })}
        </ul>

        {/* Expand button when collapsed */}
        {collapsed && (
          <div className="mt-2">
            <Tooltip
              content="사이드바 펼치기"
              side="right"
            >
              <button
                type="button"
                onClick={toggle}
                className="flex w-full items-center justify-center rounded-xl py-2.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                aria-label="사이드바 펼치기"
                data-test-id="sidebar-expand-btn"
              >
                <ChevronsRight size={18} />
              </button>
            </Tooltip>
          </div>
        )}
      </nav>

      {/* User section */}
      <div className="shrink-0 border-t border-border p-3">
        {user ? (
          collapsed ? (
            <Flex
              direction="column"
              align="center"
              gap={1}
            >
              <Tooltip
                content={displayName}
                side="right"
              >
                <Link
                  to="/profile"
                  className={cn(
                    'flex items-center justify-center rounded-xl p-2.5 transition-colors',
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
                </Link>
              </Tooltip>
              <Tooltip
                content="설정"
                side="right"
              >
                <button
                  type="button"
                  onClick={() => navigate({ to: '/profile/settings' })}
                  className="flex items-center justify-center rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  aria-label="설정"
                >
                  <Settings size={14} />
                </button>
              </Tooltip>
              <Tooltip
                content="로그아웃"
                side="right"
              >
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center justify-center rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
                  aria-label="로그아웃"
                >
                  <LogOut size={14} />
                </button>
              </Tooltip>
            </Flex>
          ) : (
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
          )
        ) : (
          <Link
            to="/login"
            className="flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-primary/90"
            data-test-id="sidebar-login"
          >
            {collapsed ? <LogOut size={18} /> : '로그인'}
          </Link>
        )}
      </div>
    </aside>
  );
}
