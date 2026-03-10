import { Button, TopLayout } from '@orka/ui';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth';

const navItems = [
  { to: '/dashboard', label: 'Overview', end: true },
  { to: '/dashboard/chat', label: 'Chat', end: false },
  { to: '/dashboard/agents', label: 'Agents', end: false },
  { to: '/dashboard/tasks', label: 'Tasks', end: false },
  { to: '/dashboard/plans', label: 'Plans', end: false },
  { to: '/dashboard/users', label: 'Users', end: false },
  { to: '/dashboard/settings/api-keys', label: 'API Keys', end: false },
] as const;

function navLinkClassName({ isActive }: { isActive: boolean }): string {
  const base =
    'px-3 py-2 rounded-md text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500';
  return isActive
    ? `${base} bg-blue-50 text-blue-700`
    : `${base} text-gray-600 hover:bg-gray-100 hover:text-gray-900`;
}

export function DashboardLayout() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <TopLayout
      className="bg-gray-50"
      navLabel="Dashboard navigation"
      logo={
        <NavLink
          to="/dashboard"
          className="text-lg font-bold text-gray-900"
        >
          A2A Platform
        </NavLink>
      }
      nav={
        <ul className="flex items-center gap-1">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={navLinkClassName}
                data-test-id={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      }
      actions={
        <>
          <span
            className="text-sm text-gray-600"
            data-test-id="nav-user-email"
          >
            {user?.email}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            data-test-id="logout-button"
          >
            Sign Out
          </Button>
        </>
      }
    >
      <Outlet />
    </TopLayout>
  );
}
