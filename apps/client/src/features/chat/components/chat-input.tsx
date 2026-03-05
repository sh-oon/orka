import { type FormEvent, useState } from 'react';
import { Button, Input } from '@a2a/ui';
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
      className="flex items-center gap-2 border-t border-border bg-white px-4 py-3 dark:bg-gray-950"
      style={{ paddingBottom: 'max(var(--sab), 0.75rem)' }}
      data-test-id="chat-input-form"
    >
      <Input
        variant="filled"
        size="sm"
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="메시지를 입력하세요..."
        disabled={disabled}
        className="flex-1 rounded-2xl"
        data-test-id="chat-input"
      />
      <Button
        type="submit"
        disabled={disabled || !text.trim()}
        variant="primary"
        size="sm"
        rounded="full"
        className="shrink-0 px-3"
        data-test-id="chat-send"
      >
        <Send size={18} />
      </Button>
    </form>
  );
}
