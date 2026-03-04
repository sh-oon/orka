import { useCallback, useEffect, useRef, useState } from 'react';
import type { Artifact, Part } from '@a2a/types';
import { Badge, Button, Divider, Icon, Spinner, Text } from '@a2a/ui';
import { useSearchParams } from 'react-router-dom';
import { useConversation } from '@/hooks/use-conversation';
import { useAgents } from '@/queries';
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

const stateVariant: Record<
  string,
  'default' | 'success' | 'warning' | 'destructive' | 'secondary'
> = {
  submitted: 'secondary',
  working: 'warning',
  'input-required': 'warning',
  completed: 'success',
  canceled: 'default',
  failed: 'destructive',
};

const SUGGESTED_PROMPTS = [
  '도쿄 2박3일 여행 계획 세워줘',
  'AI 트렌드에 대한 블로그 글 작성해줘',
  '최근 테슬라 주가 동향 알려줘',
  'TypeScript 디자인 패턴 설명해줘',
];

export function ChatHubPage() {
  const { data: agents } = useAgents();
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const autoSentRef = useRef(false);

  // Find orchestrator agent by skill tags
  const orchestrator = agents.find((a) => a.skills.some((s) => s.tags.includes('orchestrator')));

  const conversation = useConversation(orchestrator?.id);

  // Auto-send query from ?q= param
  const initialQuery = searchParams.get('q');
  useEffect(() => {
    if (initialQuery && orchestrator && !autoSentRef.current) {
      autoSentRef.current = true;
      setSearchParams({}, { replace: true });
      conversation.handleSend(initialQuery);
    }
  }, [initialQuery, orchestrator, setSearchParams, conversation.handleSend]);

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

  if (!orchestrator) {
    return (
      <section
        aria-label="Chat Hub"
        className="flex h-[calc(100vh-8rem)] items-center justify-center"
      >
        <div className="text-center">
          <Icon
            name="message-square"
            size={48}
            className="mx-auto mb-4 text-gray-300"
          />
          <Text
            as="h2"
            typography="title-sm-bold"
            className="mb-2"
          >
            No Orchestrator Agent Found
          </Text>
          <Text
            as="p"
            typography="body-sm-regular"
            className="text-muted-foreground"
          >
            Please register an agent with the &quot;orchestrator&quot; skill tag to use the Chat
            Hub.
          </Text>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Chat Hub"
      className="flex h-[calc(100vh-8rem)]"
      data-test-id="chat-hub-page"
    >
      {/* Sidebar */}
      {sidebarOpen && orchestrator && (
        <ConversationHistory
          agentId={orchestrator.id}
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
              data-test-id="chat-hub-toggle-sidebar"
            >
              <Icon
                name={sidebarOpen ? 'panel-left-close' : 'panel-left-open'}
                size={18}
              />
            </Button>
            <div>
              <Text
                as="h1"
                typography="title-sm-bold"
              >
                Chat
              </Text>
              <Text
                as="p"
                typography="body-sm-regular"
                className="text-muted-foreground"
              >
                {orchestrator.name}
              </Text>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {conversation.taskState && (
              <Badge
                variant={stateVariant[conversation.taskState] ?? 'default'}
                data-test-id="chat-hub-task-state"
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
              data-test-id="chat-hub-new"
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
        <PipelineProgress
          messages={conversation.messages}
          isActive={conversation.isActive}
        />

        {/* Messages */}
        <MessageList
          messages={conversation.messages}
          artifacts={conversation.artifacts}
          isActive={conversation.isActive}
          activeAgent={conversation.activeAgent}
          emptyStateTitle="Welcome to Chat Hub"
          emptyStateDescription="Ask me anything! I'll route your request to the best agent automatically."
          renderArtifact={renderArtifact}
          renderPart={renderPart}
        />

        <Divider />

        {/* Input */}
        <ChatInput
          input={conversation.input}
          onInputChange={conversation.setInput}
          onSend={conversation.handleSend}
          isSending={conversation.isSending}
          suggestedPrompts={SUGGESTED_PROMPTS}
          showSuggestions={showSuggestions}
          onFileSelect={conversation.setFile}
          selectedFile={conversation.file}
        />
      </div>
    </section>
  );
}
