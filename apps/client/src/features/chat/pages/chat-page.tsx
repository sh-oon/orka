import { useState } from 'react';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ChatInput } from '../components/chat-input';
import { ChatMessageBubble, type ChatMessage } from '../components/chat-message-bubble';

// ---------------------------------------------------------------------------
// TODO: JSON-RPC / SSE로 실제 에이전트와 대화 연동
// ---------------------------------------------------------------------------

export function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'agent',
      text: '안녕하세요! 무엇을 도와드릴까요? 원하는 작업을 자유롭게 말씀해주세요.',
      timestamp: new Date().toISOString(),
    },
  ]);

  function handleSend(text: string) {
    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // TODO: 실제 API 연동
    setTimeout(() => {
      const agentMsg: ChatMessage = {
        id: `agent-${Date.now()}`,
        role: 'agent',
        text: '죄송합니다. 아직 에이전트 연결이 준비 중입니다. 곧 서비스가 시작됩니다!',
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, agentMsg]);
    }, 800);
  }

  return (
    <div
      className="flex h-screen flex-col bg-slate-50"
      style={{ paddingTop: 'var(--sat)' }}
    >
      {/* Header */}
      <header className="flex shrink-0 items-center gap-3 bg-white px-4 py-3 shadow-sm">
        <Link
          to="/"
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
          data-test-id="chat-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-100">
            <Sparkles
              size={16}
              className="text-indigo-600"
            />
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900">A2A 비서</h1>
            <p className="text-[10px] text-emerald-500">온라인</p>
          </div>
        </div>
      </header>

      {/* Messages */}
      <div
        className="flex-1 space-y-4 overflow-y-auto px-4 py-6"
        data-test-id="chat-messages"
      >
        {messages.map((msg) => (
          <ChatMessageBubble
            key={msg.id}
            message={msg}
          />
        ))}
      </div>

      {/* Input */}
      <ChatInput onSend={handleSend} />
    </div>
  );
}
