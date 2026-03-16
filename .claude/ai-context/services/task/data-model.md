# Task Service — Data Model

> 현재: `packages/prisma/schema.prisma` (단일 스키마)
> 목표 Phase 3: `packages/prisma-task/`

## 아키텍처 (Phase 1 적용 완료)

```
tasks/
├── domain/          # 순수 TS — TaskEntity, TaskState 상태 머신, serializers, Port 인터페이스
├── application/     # TaskQueryService (읽기), TaskCommandService (쓰기 + Redis 이벤트)
├── infrastructure/  # PrismaTaskRepository
└── presentation/    # TasksController, DTOs
```

- Repository Port: `TASK_REPOSITORY` (Symbol)
- CQRS: 핸들러/executor는 `TaskCommandService`만 사용 (addMessage, transition, addArtifact)
- 혼합 소비자(A2A, Conversation): `TaskQueryService` + `TaskCommandService` 모두 주입
- 도메인: `VALID_TRANSITIONS`, `TERMINAL_STATES` → `domain/task-state.ts`

### Sessions 모듈 (Phase 1 적용 완료)

```
sessions/
├── domain/          # 순수 TS — SessionRepositoryPort, session.serializer (extractTextFromParts, serializeState)
├── application/     # SessionsService (create, findOne, findByUser, findOrCreate, updateTitle, delete 등)
├── infrastructure/  # PrismaSessionRepository
└── presentation/    # SessionsController, DTOs (UpdateSessionDto, DeleteSessionsDto)
```

- Repository Port: `SESSION_REPOSITORY` (Symbol)
- 외부 모듈: A2AService, ConversationController → `sessions/application/sessions.service` 사용
- findByUser 응답 직렬화는 도메인 순수 함수 활용

## 엔티티

### Task
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| sessionId | String? | 세션 ID (대화 그룹핑) |
| state | TaskState (enum) | 현재 상태 |
| agentId | String | FK → Agent |
| userId | String? | FK → User |
| metadata | Json? | 메타데이터 |

**관계:** statusHistory[], messages[], artifacts[]

### TaskState (Enum)
`SUBMITTED | WORKING | INPUT_REQUIRED | COMPLETED | CANCELED | FAILED | UNKNOWN`

**상태 전이 규칙:**
- SUBMITTED → WORKING, CANCELED, FAILED
- WORKING → COMPLETED, FAILED, CANCELED, INPUT_REQUIRED
- INPUT_REQUIRED → WORKING, CANCELED, FAILED
- COMPLETED, FAILED, CANCELED → 종료 (더 이상 전이 불가)

### TaskStatusHistory
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| taskId | String | FK → Task |
| state | TaskState | 전이된 상태 |
| message | Json? | 상태 메시지 |
| timestamp | DateTime | 전이 시점 |

### TaskMessage
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| taskId | String | FK → Task |
| role | String | "user" 또는 "agent" |
| parts | Json | Part[] (텍스트, 파일 등) |
| metadata | Json? | 메타데이터 |

### TaskArtifact
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| taskId | String | FK → Task |
| name | String? | 아티팩트 이름 |
| description | String? | 설명 |
| parts | Json | Part[] |
| index | Int | 청크 인덱스 |
| append | Boolean | 기존 아티팩트에 추가 여부 |
| lastChunk | Boolean | 마지막 청크 여부 |
| metadata | Json? | 메타데이터 |
