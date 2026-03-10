import type { Message } from '@orka/types';

// ---------------------------------------------------------------------------
// View types
// ---------------------------------------------------------------------------

export type AgentViewType = 'doc-generator' | 'web-search' | 'general-chat' | 'orchestrator';

export interface AgentViewConfig {
  viewType: AgentViewType;
  suggestedPrompts: string[];
  emptyStateTitle: string;
  emptyStateDescription: string;
  showPipelineProgress: boolean;
  messageFilter?: (message: Message) => boolean;
}

// ---------------------------------------------------------------------------
// View resolution
// ---------------------------------------------------------------------------

interface AgentLike {
  skills: { tags: string[] }[];
}

export function resolveAgentView(agent: AgentLike): AgentViewType {
  const allTags = agent.skills.flatMap((s) => s.tags);

  if (allTags.includes('orchestrator')) return 'orchestrator';
  if (allTags.includes('doc-generator') || allTags.includes('document-generation'))
    return 'doc-generator';
  if (allTags.includes('web-search') || allTags.includes('search')) return 'web-search';
  if (allTags.includes('general-chat') || allTags.includes('chat')) return 'general-chat';

  return 'orchestrator';
}

// ---------------------------------------------------------------------------
// View config factory
// ---------------------------------------------------------------------------

const VIEW_CONFIGS: Record<AgentViewType, Omit<AgentViewConfig, 'viewType'>> = {
  'doc-generator': {
    suggestedPrompts: [
      'AI 트렌드에 대한 블로그 글 작성해줘',
      '프로젝트 요구사항 문서 작성해줘',
      '기술 가이드 문서 만들어줘',
      '마케팅 보도자료 작성해줘',
    ],
    emptyStateTitle: 'Document Generator',
    emptyStateDescription:
      "Ask me to create documents. I'll research, plan, write, review, and style them for you.",
    showPipelineProgress: true,
  },
  'web-search': {
    suggestedPrompts: [
      '최근 AI 뉴스 알려줘',
      '테슬라 주가 동향 알려줘',
      'React 19 새로운 기능 알려줘',
      '2024 노벨상 수상자 알려줘',
    ],
    emptyStateTitle: 'Web Search',
    emptyStateDescription:
      "Ask me anything! I'll search the web and provide up-to-date answers with sources.",
    showPipelineProgress: false,
  },
  'general-chat': {
    suggestedPrompts: [
      '여행 계획 세워줘',
      '코드 리뷰 해줘',
      '이메일 초안 작성해줘',
      '아이디어 브레인스토밍 해줘',
    ],
    emptyStateTitle: 'General Chat',
    emptyStateDescription: "Ask me anything! I'm here to help with a wide range of tasks.",
    showPipelineProgress: false,
  },
  orchestrator: {
    suggestedPrompts: [
      '도쿄 2박3일 여행 계획 세워줘',
      'AI 트렌드에 대한 블로그 글 작성해줘',
      '최근 테슬라 주가 동향 알려줘',
      'TypeScript 디자인 패턴 설명해줘',
    ],
    emptyStateTitle: 'Welcome',
    emptyStateDescription:
      "Ask me anything! I'll route your request to the best agent automatically.",
    showPipelineProgress: false,
  },
};

export function getAgentViewConfig(viewType: AgentViewType): AgentViewConfig {
  const config = VIEW_CONFIGS[viewType];
  return { viewType, ...config };
}
