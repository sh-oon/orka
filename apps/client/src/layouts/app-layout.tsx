import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useLocation, useOutlet } from 'react-router-dom';
import { BottomNav } from '@/shared/ui/bottom-nav';
import { FloatingChatButton } from '@/shared/ui/floating-chat-button';

function FrozenOutlet() {
  const outlet = useOutlet();
  const [frozen] = useState(outlet);
  return frozen;
}

export function AppLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col bg-background font-sans">
      <main className="flex-1 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: 'easeInOut' }}
          >
            <FrozenOutlet />
          </motion.div>
        </AnimatePresence>
      </main>
      <FloatingChatButton />
      <BottomNav />
    </div>
  );
}
