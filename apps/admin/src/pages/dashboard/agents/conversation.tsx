import { useEffect, useMemo, useRef } from 'react';
import { Icon } from '@orka/ui';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useConversation } from '@/hooks/use-conversation';
import { useAgent } from '@/queries';
import { ChatLayout } from '@/shared/chat';
import { getAgentViewConfig, resolveAgentView } from '@/shared/chat/agent-views';

export function AgentConversationPage() {
  const { id: agentId } = useParams<{ id: string }>();
  const { data: agent } = useAgent(agentId!);
  const [searchParams, setSearchParams] = useSearchParams();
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

  return (
    <ChatLayout
      agentId={agentId!}
      conversation={conversation}
      title={agent.name}
      subtitle="Conversation"
      testIdPrefix="conversation"
      ariaLabel={`Conversation with ${agent.name}`}
      showPipelineProgress={viewConfig.showPipelineProgress}
      suggestedPrompts={viewConfig.suggestedPrompts}
      emptyStateTitle={viewConfig.emptyStateTitle}
      emptyStateDescription={viewConfig.emptyStateDescription}
      headerLeft={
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
      }
    />
  );
}
