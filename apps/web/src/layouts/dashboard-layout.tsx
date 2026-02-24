import { Button } from '@a2a/ui';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';

const navItems = [
  { to: '/dashboard', label: 'Overview', end: true },
  { to: '/dashboard/agents', label: 'Agents', end: false },
  { to: '/dashboard/tasks', label: 'Tasks', end: false },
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
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <nav
          className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3"
          aria-label="Dashboard navigation"
        >
          <div className="flex items-center gap-6">
            <NavLink
              to="/dashboard"
              className="text-lg font-bold text-gray-900"
            >
              A2A Platform
            </NavLink>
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
          </div>

          <div className="flex items-center gap-4">
            <span
              className="text-sm text-gray-600"
              data-test-id="nav-user-email"
            >
              {user?.email}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={logout}
              data-test-id="logout-button"
            >
              Sign Out
            </Button>
          </div>
        </nav>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
