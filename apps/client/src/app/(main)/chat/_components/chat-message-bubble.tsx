import { MarkdownRenderer, Text } from '@a2a/ui';
import { Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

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
  const timeLabel = new Date(message.timestamp).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isUser) {
    return (
      <motion.div
        className="flex justify-end"
        data-test-id={`chat-msg-${message.id}`}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      >
        <div className="max-w-[80%] rounded-2xl rounded-tr-md bg-button-primary px-4 py-3 text-white">
          <Text
            as="p"
            typography="body-sm-regular"
            className="leading-relaxed"
          >
            {message.text}
          </Text>
          <Text
            as="p"
            typography="body-xs-regular"
            className="mt-1 text-[10px] text-primary-foreground"
          >
            {timeLabel}
          </Text>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      className="flex items-start gap-3"
      data-test-id={`chat-msg-${message.id}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    >
      <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
        <Sparkles
          size={14}
          className="text-primary"
        />
      </div>
      <div className="min-w-0 flex-1">
        <MarkdownRenderer>{message.text}</MarkdownRenderer>
        <Text
          as="p"
          typography="body-xs-regular"
          className="mt-1.5 text-muted-foreground"
        >
          {timeLabel}
        </Text>
      </div>
    </motion.div>
  );
}
