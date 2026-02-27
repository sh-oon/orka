import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Artifact, Part } from '@a2a/types';
import { Badge, Button, Divider, Icon, Spinner, Text } from '@a2a/ui';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useConversation } from '@/hooks/use-conversation';
import { useAgent } from '@/queries';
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
import { getAgentViewConfig, resolveAgentView } from '@/shared/chat/agent-views';
import { filterDocGeneratorMessages } from '@/shared/chat/agent-views/doc-generator-view';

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

export function AgentConversationPage() {
  const { id: agentId } = useParams<{ id: string }>();
  const { data: agent } = useAgent(agentId!);
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const autoSentRef = useRef(false);

  const viewType = useMemo(() => resolveAgentView(agent), [agent]);
  const viewConfig = useMemo(() => getAgentViewConfig(viewType), [viewType]);

  const conversation = useConversation(agentId);

  // Auto-send from ?q= query param
  const initialQuery = searchParams.get('q');
  useEffect(() => {
    if (initialQuery && !autoSentRef.current) {
      autoSentRef.current = true;
      setSearchParams({}, { replace: true });
      conversation.handleSend(initialQuery);
    }
  }, [initialQuery, setSearchParams, conversation.handleSend]);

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

  const messageFilter = useMemo(() => {
    if (viewType === 'doc-generator') return filterDocGeneratorMessages;
    return undefined;
  }, [viewType]);

  const showSuggestions = conversation.messages.length === 0;

  return (
    <section
      aria-label={`Conversation with ${agent.name}`}
      className="flex h-[calc(100vh-8rem)]"
      data-test-id="conversation-page"
    >
      {/* Sidebar */}
      {sidebarOpen && agentId && (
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
              data-test-id="conversation-toggle-sidebar"
            >
              <Icon
                name={sidebarOpen ? 'panel-left-close' : 'panel-left-open'}
                size={18}
              />
            </Button>
            <Link
              to={`/dashboard/agents/${agentId}`}
              className="text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Back to agent detail"
              data-test-id="conversation-back"
            >
              <Icon
                name="arrow-left"
                size={20}
              />
            </Link>
            <div>
              <Text
                as="h1"
                typography="title-sm-bold"
              >
                {agent.name}
              </Text>
              <Text
                as="p"
                typography="text-sm-regular"
                className="text-muted-foreground"
              >
                Conversation
              </Text>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {conversation.taskState && (
              <Badge
                variant={stateVariant[conversation.taskState] ?? 'default'}
                data-test-id="conversation-task-state"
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
              data-test-id="conversation-new"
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

        {/* Pipeline Progress (doc-generator view) */}
        {viewConfig.showPipelineProgress && (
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
          emptyStateTitle={viewConfig.emptyStateTitle}
          emptyStateDescription={viewConfig.emptyStateDescription}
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
          suggestedPrompts={viewConfig.suggestedPrompts}
          showSuggestions={showSuggestions}
          onFileSelect={conversation.setFile}
          selectedFile={conversation.file}
        />
      </div>
    </section>
  );
}
