# Agent Service — Data Model

> 현재: `packages/prisma/schema.prisma` (단일 스키마)
> 목표 Phase 3: `packages/prisma-agent/`

## 아키텍처 (Phase 1 적용 완료)

```
agents/
├── domain/          # 순수 TS — AgentEntity, AgentSkillData, serializeAgent(), buildAgentCard(), Port 인터페이스
├── application/     # AgentQueryService, AgentCommandService, ApiKeyService
├── infrastructure/  # PrismaAgentRepository, PrismaApiKeyRepository
└── presentation/    # Controllers, DTOs, Guards
```

- Repository Port 패턴: `AGENT_REPOSITORY` (Symbol), `API_KEY_REPOSITORY` (Symbol)
- 외부 모듈은 `AgentQueryService.findOneEntity()` 또는 `getAgentCard()` 사용

## 엔티티

### Agent
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| name | String | 에이전트 이름 |
| description | String | 설명 |
| url | String? | 에이전트 URL |
| version | String | 버전 (기본 "1.0.0") |
| streaming | Boolean | 스트리밍 지원 여부 |
| pushNotifications | Boolean | 푸시 알림 지원 |
| stateTransitionHistory | Boolean | 상태 전이 이력 저장 |
| defaultInputModes | String[] | 기본 입력 모드 ["text"] |
| defaultOutputModes | String[] | 기본 출력 모드 ["text"] |
| authSchemes | String[] | 인증 스키마 |
| systemPrompt | String? | 시스템 프롬프트 (핸들러 기본 프롬프트 오버라이드) |
| isActive | Boolean | 활성 상태 |
| isPublic | Boolean | 공개 여부 |
| userId | String? | FK → User (소유자) |

**관계:** skills[], tasks[], planAgents[]

### AgentSkill
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| name | String | 스킬 이름 |
| description | String | 설명 |
| tags | String[] | 태그 |
| examples | String[] | 예시 |
| agentId | String | FK → Agent |
