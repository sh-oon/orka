import { type FormEvent, useState } from 'react';
import { Button, Input } from '@orka/ui';
import { Send, Square } from 'lucide-react';

interface ChatInputProps {
  onSend: (text: string) => void;
  onStop?: () => void;
  disabled?: boolean;
  isSending?: boolean;
}

export function ChatInput({ onSend, onStop, disabled, isSending }: ChatInputProps) {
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
      style={{ paddingBottom: '0.75rem' }}
      data-test-id="chat-input-form"
    >
      <Input
        variant="filled"
        size="sm"
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="메시지를 입력하세요..."
        disabled={disabled || isSending}
        className="flex-1 rounded-2xl"
        data-test-id="chat-input"
      />
      {isSending ? (
        <Button
          type="button"
          onClick={onStop}
          variant="outline"
          size="sm"
          rounded="full"
          className="shrink-0 px-3"
          data-test-id="chat-stop"
        >
          <Square size={16} />
        </Button>
      ) : (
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
      )}
    </form>
  );
}
