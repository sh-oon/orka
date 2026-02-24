import { Outlet } from 'react-router-dom';
import { BottomNav } from '@/shared/ui/bottom-nav';
import { FloatingChatButton } from '@/shared/ui/floating-chat-button';

export function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50 font-sans">
      <main className="flex-1 pb-28">
        <Outlet />
      </main>
      <FloatingChatButton />
      <BottomNav />
    </div>
  );
}
