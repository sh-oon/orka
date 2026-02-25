interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  timestamp: string;
  isStatus?: boolean;
  statusStep?: string;
  statusPhase?: 'start' | 'end';
}

export type { ChatMessage };

export function ChatMessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
      data-test-id={`chat-msg-${message.id}`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'rounded-tr-md bg-indigo-600 text-white'
            : 'rounded-tl-md border border-slate-200 bg-white text-slate-900'
        }`}
      >
        <p className="text-sm leading-relaxed">{message.text}</p>
        <p className={`mt-1 text-[10px] ${isUser ? 'text-indigo-200' : 'text-slate-400'}`}>
          {new Date(message.timestamp).toLocaleTimeString('ko-KR', {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </p>
      </div>
    </div>
  );
}
