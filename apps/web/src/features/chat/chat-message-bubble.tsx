import type { Artifact } from '@orka/types';
import { Flex, MarkdownRenderer, motionPreset, Text } from '@orka/ui';
import { AlertCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { ArtifactPreviewCard } from '@/features/artifact-editor/artifact-preview-card';
import type { ChatMessage } from '@/types/chat';

export type { ChatMessage };

interface ChatMessageBubbleProps {
  message: ChatMessage;
  onArtifactClick?: (artifact: Artifact) => void;
}

export function ChatMessageBubble({ message, onArtifactClick }: ChatMessageBubbleProps) {
  const isUser = message.role === 'user';
  const timeLabel = new Date(message.timestamp).toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  if (isUser) {
    return (
      <Flex
        as={motion.div}
        justify="end"
        data-test-id={`chat-msg-${message.id}`}
        {...motionPreset.slideInRight}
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
      </Flex>
    );
  }

  if (message.isError) {
    return (
      <Flex
        as={motion.div}
        align="start"
        gap={3}
        data-test-id={`chat-msg-${message.id}`}
        {...motionPreset.slideInLeft}
      >
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100 dark:bg-red-950">
          <AlertCircle
            size={14}
            className="text-red-500"
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="rounded-2xl rounded-tl-md border border-red-200 bg-red-50 px-4 py-3 dark:border-red-900 dark:bg-red-950/50">
            <Text
              as="p"
              typography="body-sm-regular"
              className="leading-relaxed text-red-700 dark:text-red-400"
            >
              {message.text}
            </Text>
          </div>
          <Text
            as="p"
            typography="body-xs-regular"
            className="mt-1.5 text-muted-foreground"
          >
            {timeLabel}
          </Text>
        </div>
      </Flex>
    );
  }

  return (
    <Flex
      as={motion.div}
      align="start"
      gap={3}
      data-test-id={`chat-msg-${message.id}`}
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
    >
      <img
        src="/icon.png"
        alt="Orka"
        className="mt-0.5 h-7 w-7 shrink-0 rounded-full"
      />
      <div className="min-w-0 flex-1">
        {message.artifact ? (
          <ArtifactPreviewCard
            artifact={message.artifact}
            onClick={onArtifactClick ? () => onArtifactClick(message.artifact!) : undefined}
          />
        ) : (
          <MarkdownRenderer>{message.text}</MarkdownRenderer>
        )}
        <Text
          as="p"
          typography="body-xs-regular"
          className="mt-1.5 text-muted-foreground"
        >
          {timeLabel}
        </Text>
      </div>
    </Flex>
  );
}
