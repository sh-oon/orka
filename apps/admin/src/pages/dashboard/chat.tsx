import { useEffect, useRef } from 'react';
import { Icon, Text } from '@orka/ui';
import { useSearchParams } from 'react-router-dom';
import { useConversation } from '@/hooks/use-conversation';
import { useAgents } from '@/queries';
import { ChatLayout } from '@/shared/chat';

const SUGGESTED_PROMPTS = [
  '도쿄 2박3일 여행 계획 세워줘',
  'AI 트렌드에 대한 블로그 글 작성해줘',
  '최근 테슬라 주가 동향 알려줘',
  'TypeScript 디자인 패턴 설명해줘',
];

export function ChatHubPage() {
  const { data: agents } = useAgents();
  const [searchParams, setSearchParams] = useSearchParams();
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
    <ChatLayout
      agentId={orchestrator.id}
      conversation={conversation}
      title="Chat"
      subtitle={orchestrator.name}
      testIdPrefix="chat-hub"
      ariaLabel="Chat Hub"
      showPipelineProgress
      suggestedPrompts={SUGGESTED_PROMPTS}
      emptyStateTitle="Welcome to Chat Hub"
      emptyStateDescription="Ask me anything! I'll route your request to the best agent automatically."
    />
  );
}
