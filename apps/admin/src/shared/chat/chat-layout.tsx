import { type ReactNode, useCallback, useState } from 'react';
import type { Artifact, Message, Part } from '@orka/types';
import { Badge, Button, Divider, Icon, Spinner, Text } from '@orka/ui';
import type { ConversationActions, ConversationState } from '@/hooks/use-conversation';
import {
  ArtifactRenderer,
  ChatInput,
  ConversationHistory,
  hasSourceLinks,
  MessageList,
  PartRenderer,
  PipelineProgress,
  SourceLinksRenderer,
} from '@/shared/chat';
import { taskStateVariant } from '@/shared/lib/task-state-variant';

export interface ChatLayoutProps {
  /** Agent ID for conversation history sidebar */
  agentId: string;
  /** Conversation hook return value (state + actions) */
  conversation: ConversationState & ConversationActions;
  /** Title displayed in the header */
  title: string;
  /** Subtitle displayed below the title */
  subtitle: string;
  /** Prefix for data-test-id attributes */
  testIdPrefix: string;
  /** Whether to show the pipeline progress bar */
  showPipelineProgress?: boolean;
  /** Suggested prompts for empty state */
  suggestedPrompts?: string[];
  /** Empty state title */
  emptyStateTitle?: string;
  /** Empty state description */
  emptyStateDescription?: string;
  /** Optional message filter (e.g. doc-generator) */
  messageFilter?: (message: Message) => boolean;
  /** Optional header left actions (e.g. back link) */
  headerLeft?: ReactNode;
  /** Section aria-label */
  ariaLabel: string;
}

export function ChatLayout({
  agentId,
  conversation,
  title,
  subtitle,
  testIdPrefix,
  showPipelineProgress = false,
  suggestedPrompts,
  emptyStateTitle,
  emptyStateDescription,
  messageFilter,
  headerLeft,
  ariaLabel,
}: ChatLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const renderArtifact = useCallback((artifact: Artifact) => {
    return <ArtifactRenderer artifact={artifact} />;
  }, []);

  const renderPart = useCallback((part: Part, index: number) => {
    if (part.type === 'text' && hasSourceLinks(part.text)) {
      return (
        <SourceLinksRenderer
          key={`part-${index}`}
          text={part.text}
        />
      );
    }
    return (
      <PartRenderer
        key={`part-${index}`}
        part={part}
      />
    );
  }, []);

  const showSuggestions = conversation.messages.length === 0;

  return (
    <section
      aria-label={ariaLabel}
      className="flex h-[calc(100vh-8rem)]"
      data-test-id={`${testIdPrefix}-page`}
    >
      {/* Sidebar */}
      {sidebarOpen && (
        <ConversationHistory
          agentId={agentId}
          currentTaskId={conversation.taskId}
          onSelectTask={conversation.handleSelectTask}
          onNewConversation={conversation.handleNewConversation}
        />
      )}

      {/* Main chat area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 pl-4 pr-0 pt-0">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
              data-test-id={`${testIdPrefix}-toggle-sidebar`}
            >
              <Icon
                name={sidebarOpen ? 'panel-left-close' : 'panel-left-open'}
                size={18}
              />
            </Button>
            {headerLeft}
            <div>
              <Text
                as="h1"
                typography="title-sm-bold"
              >
                {title}
              </Text>
              <Text
                as="p"
                typography="body-sm-regular"
                className="text-muted-foreground"
              >
                {subtitle}
              </Text>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {conversation.taskState && (
              <Badge
                variant={taskStateVariant[conversation.taskState] ?? 'default'}
                data-test-id={`${testIdPrefix}-task-state`}
              >
                {conversation.taskState}
              </Badge>
            )}
            {conversation.isActive && (
              <Spinner
                size="sm"
                label="Processing"
              />
            )}
            <Button
              variant="secondary"
              size="sm"
              onClick={conversation.handleNewConversation}
              data-test-id={`${testIdPrefix}-new`}
            >
              <Icon
                name="plus"
                size={16}
              />
              <span className="ml-1">New</span>
            </Button>
          </div>
        </div>

        <Divider />

        {/* Pipeline Progress */}
        {showPipelineProgress && (
          <PipelineProgress
            messages={conversation.messages}
            isActive={conversation.isActive}
          />
        )}

        {/* Messages */}
        <MessageList
          messages={conversation.messages}
          artifacts={conversation.artifacts}
          isActive={conversation.isActive}
          activeAgent={conversation.activeAgent}
          emptyStateTitle={emptyStateTitle}
          emptyStateDescription={emptyStateDescription}
          renderArtifact={renderArtifact}
          renderPart={renderPart}
          messageFilter={messageFilter}
        />

        <Divider />

        {/* Input */}
        <ChatInput
          input={conversation.input}
          onInputChange={conversation.setInput}
          onSend={conversation.handleSend}
          isSending={conversation.isSending}
          suggestedPrompts={suggestedPrompts}
          showSuggestions={showSuggestions}
          onFileSelect={conversation.setFile}
          selectedFile={conversation.file}
        />
      </div>
    </section>
  );
}
