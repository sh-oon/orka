import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Button } from '@orka/ui';
import { cn } from '@orka/utils';
import { useNavigate } from '@tanstack/react-router';
import { ArrowUp, Globe, Paperclip, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRequireAuth } from '@/hooks/use-require-auth';

const MAX_HEIGHT = 120;

interface HomeComposerProps {
  className?: string;
}

export function HomeComposer({ className }: HomeComposerProps) {
  const navigate = useNavigate();
  const { requireAuth } = useRequireAuth();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const hasText = text.trim().length > 0;

  const resizeTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, MAX_HEIGHT)}px`;
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: text triggers textarea resize
  useEffect(() => {
    resizeTextarea();
  }, [text, resizeTextarea]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    if (!requireAuth(`/chat?q=${encodeURIComponent(trimmed)}`)) return;
    navigate({ to: '/chat', search: { q: trimmed } });
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className={cn('w-full max-w-lg lg:max-w-xl', className)}
      data-test-id="home-composer"
    >
      <motion.div
        animate={isFocused ? 'focused' : 'idle'}
        variants={{
          idle: { boxShadow: '0 1px 3px 0 rgba(0,0,0,0.06)' },
          focused: { boxShadow: '0 4px 24px -4px rgba(0,0,0,0.10)' },
        }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        className={cn(
          'relative overflow-hidden rounded-2xl border bg-background transition-colors duration-200',
          isFocused ? 'border-primary/30' : 'border-border'
        )}
      >
        {/* Textarea */}
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder="무엇이든 물어보세요..."
          rows={1}
          className="w-full resize-none bg-transparent px-4 pt-4 pb-1 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
          data-test-id="home-search"
        />

        {/* Bottom toolbar */}
        <div className="flex items-center justify-between px-2 pb-2">
          <div className="flex items-center gap-0.5">
            <ToolbarButton
              label="파일 첨부"
              disabled
            >
              <Paperclip size={16} />
            </ToolbarButton>
            <ToolbarButton
              label="웹 검색"
              disabled
            >
              <Globe size={16} />
            </ToolbarButton>
            <ToolbarButton
              label="AI 모드"
              disabled
            >
              <Sparkles size={16} />
            </ToolbarButton>
          </div>

          <AnimatePresence mode="popLayout">
            {hasText ? (
              <motion.div
                key="send"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              >
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  rounded="full"
                  className="h-8 w-8 p-0"
                  data-test-id="home-send"
                >
                  <ArrowUp size={16} />
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key="send-disabled"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 0.4 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 25 }}
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-muted">
                  <ArrowUp
                    size={16}
                    className="text-muted-foreground"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </form>
  );
}

function ToolbarButton({
  children,
  label,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  disabled?: boolean;
  onClick?: () => void;
}) {
  return (
    <motion.button
      type="button"
      disabled={disabled}
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors',
        disabled
          ? 'cursor-default opacity-40'
          : 'cursor-pointer hover:bg-muted hover:text-foreground active:bg-muted/80'
      )}
      aria-label={label}
    >
      {children}
    </motion.button>
  );
}
