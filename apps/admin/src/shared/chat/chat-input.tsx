import { useRef } from 'react';
import { Button, Icon, Spinner, Textarea } from '@orka/ui';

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
  onFileSelect?: (file: File | null) => void;
  selectedFile?: File | null;
  acceptedFileTypes?: string;
}

export function ChatInput({
  input,
  onInputChange,
  onSend,
  isSending,
  placeholder = 'Type a message... (Enter to send, Shift+Enter for newline)',
  suggestedPrompts,
  showSuggestions = false,
  onFileSelect,
  selectedFile,
  acceptedFileTypes = '.pdf,.docx,.txt',
}: ChatInputProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    onFileSelect?.(file);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div data-test-id="conversation-input-area">
      {showSuggestions && suggestedPrompts && suggestedPrompts.length > 0 && (
        <SuggestedPrompts
          prompts={suggestedPrompts}
          onSelect={handlePromptSelect}
        />
      )}

      {/* Selected file indicator */}
      {selectedFile && (
        <div
          className="mx-4 mt-2 flex items-center gap-2 rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm text-blue-700"
          data-test-id="chat-selected-file"
        >
          <Icon
            name="file"
            size={14}
          />
          <span className="truncate">{selectedFile.name}</span>
          <button
            type="button"
            onClick={() => onFileSelect?.(null)}
            className="ml-auto shrink-0 rounded p-0.5 hover:bg-blue-100"
            aria-label="Remove file"
            data-test-id="chat-remove-file"
          >
            <Icon
              name="x"
              size={14}
            />
          </button>
        </div>
      )}

      <div className="flex gap-2 px-4 pt-4">
        {onFileSelect && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept={acceptedFileTypes}
              onChange={handleFileChange}
              className="hidden"
              data-test-id="chat-file-input"
            />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={!canSend}
              aria-label="Attach file"
              data-test-id="chat-attach-file"
            >
              <Icon
                name="paperclip"
                size={18}
              />
            </Button>
          </>
        )}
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
          disabled={!canSend || (!input.trim() && !selectedFile)}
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
