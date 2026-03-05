import { MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';

export function FloatingChatButton() {
  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20, delay: 0.3 }}
      className="fixed bottom-24 right-6 z-40"
    >
      <motion.div whileTap={{ scale: 0.9 }}>
        <Link
          to="/chat"
          className="flex rounded-full bg-button-primary p-4 text-button-primary-foreground shadow-soft-sm"
          aria-label="채팅 열기"
          data-test-id="floating-chat-button"
        >
          <MessageCircle size={24} />
        </Link>
      </motion.div>
    </motion.div>
  );
}
