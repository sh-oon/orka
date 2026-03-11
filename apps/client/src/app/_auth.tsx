import { createFileRoute, Outlet } from '@tanstack/react-router';

export const Route = createFileRoute('/_auth')({
  component: AuthLayout,
});

function AuthLayout() {
  return (
    <div
      className="flex flex-col overflow-hidden"
      style={{ height: '100dvh', paddingTop: 'var(--sat)', paddingBottom: 'var(--sab)' }}
    >
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
