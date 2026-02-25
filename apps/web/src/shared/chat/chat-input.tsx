import { Button, Icon, Spinner, Textarea } from '@a2a/ui';

// ---------------------------------------------------------------------------
// SuggestedPrompts
// ---------------------------------------------------------------------------

function SuggestedPrompts({
  prompts,
  onSelect,
}: {
  prompts: string[];
  onSelect: (prompt: string) => void;
}) {
  return (
    <div
      className="flex flex-wrap gap-2 px-4 pb-2"
      data-test-id="chat-suggested-prompts"
    >
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onSelect(prompt)}
          className="rounded-full border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
          data-test-id="chat-suggested-prompt"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ChatInput
// ---------------------------------------------------------------------------

export interface ChatInputProps {
  input: string;
  onInputChange: (value: string) => void;
  onSend: (text?: string) => void;
  isSending: boolean;
  placeholder?: string;
  suggestedPrompts?: string[];
  showSuggestions?: boolean;
}

export function ChatInput({
  input,
  onInputChange,
  onSend,
  isSending,
  placeholder = 'Type a message... (Enter to send, Shift+Enter for newline)',
  suggestedPrompts,
  showSuggestions = false,
}: ChatInputProps) {
  const canSend = !isSending;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const handlePromptSelect = (prompt: string) => {
    onSend(prompt);
  };

  return (
    <div data-test-id="conversation-input-area">
      {showSuggestions && suggestedPrompts && suggestedPrompts.length > 0 && (
        <SuggestedPrompts
          prompts={suggestedPrompts}
          onSelect={handlePromptSelect}
        />
      )}
      <div className="flex gap-2 px-4 pt-4">
        <Textarea
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          rows={2}
          disabled={!canSend}
          className="flex-1 resize-none"
          data-test-id="conversation-input"
        />
        <Button
          onClick={() => onSend()}
          disabled={!canSend || !input.trim()}
          data-test-id="conversation-send"
        >
          {isSending ? (
            <Spinner
              size="sm"
              color="inherit"
              label="Sending"
            />
          ) : (
            <Icon
              name="send"
              size={16}
            />
          )}
          <span className="ml-1">Send</span>
        </Button>
      </div>
    </div>
  );
}
