import { MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export function FloatingChatButton() {
  return (
    <Link
      to="/chat"
      className="fixed bottom-24 right-6 z-40 rounded-full bg-indigo-600 p-4 text-white shadow-2xl shadow-indigo-200 transition-transform hover:scale-110 active:scale-95"
      aria-label="채팅 열기"
      data-test-id="floating-chat-button"
    >
      <MessageCircle size={24} />
    </Link>
  );
}
