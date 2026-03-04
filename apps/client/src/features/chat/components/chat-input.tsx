import { type FormEvent, useState } from 'react';
import { Send } from 'lucide-react';

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

export function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [text, setText] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed);
    setText('');
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 border-t border-border bg-white px-4 py-3"
      style={{ paddingBottom: 'max(var(--sab), 0.75rem)' }}
      data-test-id="chat-input-form"
    >
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="메시지를 입력하세요..."
        disabled={disabled}
        className="flex-1 rounded-2xl border-none bg-muted px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40 disabled:opacity-50"
        data-test-id="chat-input"
      />
      <button
        type="submit"
        disabled={disabled || !text.trim()}
        className="rounded-2xl bg-button-primary p-3 text-white transition-colors hover:bg-button-primary-hover disabled:opacity-40"
        data-test-id="chat-send"
      >
        <Send size={18} />
      </button>
    </form>
  );
}
