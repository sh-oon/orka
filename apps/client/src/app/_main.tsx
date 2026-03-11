import { useEffect } from 'react';
import { createFileRoute, Outlet } from '@tanstack/react-router';
import { DesktopSidebar } from '@/features/layout/desktop-sidebar';
import { useAuthStore } from '@/stores/auth';

export const Route = createFileRoute('/_main')({
  component: MainLayout,
});

function MainLayout() {
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  return (
    <div
      className="flex overflow-hidden"
      style={{ height: '100dvh', paddingTop: 'var(--sat)', paddingBottom: 'var(--sab)' }}
    >
      <DesktopSidebar />
      <main className="flex flex-1 flex-col overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
