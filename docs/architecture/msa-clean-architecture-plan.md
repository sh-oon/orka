# Orka 클린 아키텍처 전환 계획

> 최종 업데이트: 2026-03-16 | 현재 Phase: 1 (클린 아키텍처 — 백엔드 완료)
> 배포 환경: 로컬 PC (Docker Compose)

---

## 1. 현황 분석

### 1.1 현재 백엔드 아키텍처

Orka는 **단일 NestJS 모놀리식 서버**(`apps/server`)에 16개 모듈이 결합된 구조이다.

```
apps/server/src/
├── a2a/              # A2A 프로토콜 (JSON-RPC 2.0, SSE) — 3 Controllers
├── agent-executor/   # 에이전트 실행 엔진 (Dynamic Module, Handler Registry)
├── agent-handlers/   # 핸들러 11종
│   ├── general-chat/         # 일반 대화
│   ├── doc-generator/        # 문서 생성 (Planner→Writer→Critic→Styler)
│   ├── prd-analyzer/         # PRD 분석 (5 sub-handlers)
│   ├── sprint-planner/       # 스프린트 계획 (5 sub-handlers)
│   ├── test-case-generator/  # 테스트 케이스 생성 (5 sub-handlers)
│   ├── api-doc-generator/    # API 문서 생성 (5 sub-handlers)
│   ├── diagram-generator/    # 다이어그램 생성 (5 sub-handlers)
│   ├── web-search/           # 웹 검색 (Tavily)
│   ├── orchestrator/         # 파이프라인 오케스트레이션 (6 pipelines)
│   └── shared/               # 공용 SDUI 헬퍼
├── agents/           # 에이전트 CRUD, API 키
├── auth/             # JWT + Google OAuth (Passport)
├── crypto/           # 암호화 유틸리티
├── database/         # DatabaseService (Prisma wrapper, Global)
├── export/           # PPTX, DOCX, XLSX 변환
├── file-upload/      # MinIO 파일 업로드
├── llm/              # LLM 프로바이더 (OpenAI, Anthropic, Gemini, OpenRouter, vLLM)
├── output-agent/     # 출력 파이프라인
│   ├── processors/           # 5종 (Text, File, Document, Data, Composite)
│   ├── post-processor/       # 3 steps (Enrich, Format, Sanitize)
│   ├── output-renderer/      # 3 renderers (Presentation, Document, Spreadsheet)
│   ├── sdui-converter/       # SDUI 변환
│   └── aggregator/           # 2 strategies (Merge, Select)
├── plans/            # 구독/플랜 관리
├── redis/            # Redis pub/sub
├── sdui/             # Server-Driven UI
├── sessions/         # 세션 관리
└── tasks/            # 태스크 상태 관리
```

### 1.2 현재 프론트엔드 아키텍처

3개의 독립 앱이 **동일 API 서버**를 호출하는 모노레포 SPA 구조이다.

```
apps/
├── web/      # React 19 + TanStack Start/Router — 사용자 앱 (port 3100)
│   └── src/
│       ├── app/           # File-based routes (_auth, _main)
│       ├── features/      # activity, artifact-editor, chat, home, layout, profile, store
│       ├── queries/       # TanStack Query hooks (use-tasks, use-agents, use-usage)
│       ├── stores/        # Zustand (auth, sidebar)
│       ├── schemas/       # Zod validation
│       ├── lib/           # api-client (Ky), webview-bridge
│       └── shared/        # error-boundary, ui
│
├── admin/    # React 19 + React Router 7 — 관리자 대시보드 (port 4001)
│   └── src/
│       ├── pages/         # auth, dashboard (agents, tasks, plans, settings, users, chat, sdui)
│       ├── queries/       # agents, tasks, plans, api-keys, sdui
│       ├── schemas/       # agent, task, plan, api-key, sdui
│       ├── stores/        # auth
│       ├── shared/        # chat, sdui, ui, lib
│       └── layouts/       # dashboard-layout
│
└── mobile/   # React Native (Expo 55, Expo Router) — WebView 기반
    ├── app/              # (tabs) — home, activity, store, profile
    └── src/
        ├── components/    # web-app-view (WebView bridge)
        ├── contexts/      # webview-context
        └── hooks/         # deep-link, service-discovery
```

### 1.3 데이터 모델 (Prisma — 단일 스키마)

```
User (11 fields)
├── agents[], apiKeys[], tasks[], sessions[], usageRecords[], oauthAccounts[]
└── plan (Plan)

Agent (18 fields) — capabilities, inputModes, outputModes, authSchemes
├── skills[], tasks[], sessions[], planAgents[]
└── user? (nullable — 공개 에이전트)

Session (8 fields) — user + agent 매핑
└── tasks[]

Task (12 fields) — state: SUBMITTED→WORKING→COMPLETED|FAILED|CANCELED|INPUT_REQUIRED
├── statusHistory[], messages[], artifacts[]
└── session, agent, user?

TaskMessage (5 fields) — role, parts (JSON)
TaskArtifact (9 fields) — name, parts (JSON), index, append, lastChunk
TaskStatusHistory (4 fields) — state, message, timestamp
ApiKey (8 fields) — keyHash (bcrypt), keyPrefix, isActive, expiresAt
Plan (10 fields) — dailyLimit, monthlyLimit, isDefault
UsageRecord (7 fields) — userId+date unique, count
OAuthAccount (7 fields) — provider, providerAccountId
PlanAgent (4 fields) — plan ↔ agent 매핑
```

### 1.4 공유 패키지

```
packages/
├── prisma/       # 단일 PostgreSQL 16 스키마 + generated client
├── a2a-types/    # A2A 프로토콜 타입 (agent-card, json-rpc, message, task, streaming, sdui, error)
├── a2a-client/   # A2A Client SDK (A2AClient class)
├── sdui-types/   # SDUI 컴포넌트 트리 타입 (blocks, actions, schema, version)
├── ui/           # 45+ React 컴포넌트 (Tailwind 4, CVA, Storybook 10)
├── tokens/       # CSS 디자인 토큰 (tokens, semantic, typography)
├── utils/        # cn(), cva(), debounce(), formatDate()
├── bridge/       # WebView 브릿지 (Native↔Web 메시지)
└── tsconfig/     # 공유 TS configs (base, nestjs, vite-react, react-library)
```

### 1.5 현재 문제점

| 영역 | 문제 | 설명 |
|------|------|------|
| **백엔드** | 강한 결합 | `DatabaseService`가 Global — 모든 서비스에서 Prisma 직접 호출. 비즈니스 로직과 인프라 혼재 |
| **백엔드** | 프레임워크 종속 | 도메인 로직이 NestJS 서비스 클래스 안에 직접 작성 — 테스트/교체 어려움 |
| **백엔드** | 서비스 간 직접 참조 | TasksService → RedisService → A2AService 등 순환에 가까운 의존 관계 |
| **프론트** | 코드 중복 | web과 admin이 동일한 chat, SDUI renderer, query hooks를 각각 구현 |

---

## 2. 목표 아키텍처

### 2.1 전략: 모놀리스 내부 정리 + 공유 패키지 추출

로컬 PC 배포 환경에서는 MSA/MFE로 분리하는 것이 오버엔지니어링이다.
대신 **모놀리스를 유지하면서 내부 구조를 정리**하는 데 집중한다.

```
┌─────────────────────────────────────────────────────┐
│                   apps/server                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │  agents/  │ │  tasks/  │ │  auth/   │ │  llm/  │ │
│  │ domain/   │ │ domain/  │ │ domain/  │ │ domain/│ │
│  │ app/      │ │ app/     │ │ app/     │ │ app/   │ │
│  │ infra/    │ │ infra/   │ │ infra/   │ │ infra/ │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘ │
│                                                      │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
│  │sessions/ │ │   a2a/   │ │ export/  │ │ plans/ │ │
│  │ domain/  │ │ domain/  │ │ domain/  │ │ domain/│ │
│  │ app/     │ │ app/     │ │ app/     │ │ app/   │ │
│  │ infra/   │ │ infra/   │ │ infra/   │ │ infra/ │ │
│  └──────────┘ └──────────┘ └──────────┘ └────────┘ │
│                                                      │
│  ┌─────────────────────────────────────────────────┐ │
│  │           공통 인프라 (database, redis, crypto)    │ │
│  └─────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────┘

┌──────────┐  ┌──────────┐  ┌──────────┐
│ apps/web │  │apps/admin│  │apps/mobile│
│ (SPA)    │  │ (SPA)    │  │ (Expo)   │
└─────┬────┘  └─────┬────┘  └─────┬────┘
      │             │             │
      └──────┬──────┘             │
             │                    │
    ┌────────▼────────┐           │
    │  공유 패키지       │◄──────────┘
    │  query-core      │
    │  auth-kit        │
    │  chat-kit        │
    │  ui, tokens, ... │
    └─────────────────┘
```

### 2.2 백엔드: 모듈별 클린 아키텍처 적용

모놀리스 내부에서 각 모듈을 **헥사고날 아키텍처(Ports & Adapters)** 로 재구성한다.
배포 단위는 바뀌지 않는다. `apps/server` 하나를 유지한다.

#### 바운디드 컨텍스트 (모듈 경계)

| 모듈 | 현재 소스 | 책임 |
|------|-----------|------|
| **Auth** | `auth/`, `plans/` | 사용자 인증, OAuth, 구독/플랜, 사용량 추적 |
| **Agents** | `agents/` | 에이전트 CRUD, API 키, AgentCard |
| **Sessions** | `sessions/` | 세션 생명주기 관리 |
| **Tasks** | `tasks/` | 태스크 상태 머신, 메시지/아티팩트 관리 |
| **A2A** | `a2a/`, `agent-executor/` | A2A 프로토콜, 실행 오케스트레이션 |
| **LLM** | `llm/` | LLM 프로바이더 추상화 (5종) |
| **Export** | `export/`, `output-agent/`, `sdui/` | 출력 파이프라인, 문서 변환, SDUI |
| **Handlers** | `agent-handlers/` | 11종 도메인 핸들러, 파이프라인 |

### 2.3 프론트엔드: 공유 패키지 추출

MFE 분리 없이, web/admin 간 **중복 코드를 공유 패키지로 추출**한다.
각 앱은 독립 SPA를 유지한다.

| 패키지 | 추출 대상 | 용도 |
|--------|-----------|------|
| **@orka/query-core** | web/queries, admin/queries | 공유 TanStack Query hooks, API client factory, 에러 핸들링 |
| **@orka/auth-kit** | web/stores/auth, admin/stores/auth | AuthProvider, useAuth, 세션 관리 |
| **@orka/chat-kit** | web/features/chat, admin/shared/chat | MessageList, ChatInput, SSE parser, artifact-renderer |

### 2.4 공유 패키지 (최종)

```
packages/
├── prisma/           # 단일 PostgreSQL 16 스키마 (변경 없음)
│
├── a2a-types/        # A2A 프로토콜 타입 (기존)
├── a2a-client/       # A2A Client SDK (기존)
├── sdui-types/       # SDUI 컴포넌트 트리 타입 (기존)
├── types/            # 공유 타입 (기존)
│
├── ui/               # 디자인 시스템 45+ 컴포넌트 (기존)
├── tokens/           # CSS 디자인 토큰 (기존)
├── utils/            # 유틸리티 (기존)
├── bridge/           # WebView 브릿지 (기존)
├── tsconfig/         # TS 설정 (기존)
│
├── query-core/       # (NEW) 공유 TanStack Query hooks, API client factory
├── auth-kit/         # (NEW) 공유 인증 로직 (AuthProvider, useAuth)
└── chat-kit/         # (NEW) 공유 채팅 UI (MessageList, ChatInput, SSE parser)
```

---

## 3. 클린 아키텍처 구조

### 3.1 레이어 구조

각 모듈 내부를 동일한 3계층으로 재구성한다.

```
apps/server/src/{module}/
├── domain/                        # 핵심 계층 (프레임워크 무관)
│   ├── entities/                  #   도메인 엔티티 (순수 클래스)
│   ├── value-objects/             #   값 객체 (불변)
│   ├── repositories/              #   리포지토리 인터페이스 (Port)
│   ├── services/                  #   도메인 서비스 (비즈니스 규칙)
│   ├── events/                    #   도메인 이벤트
│   └── errors/                    #   도메인 에러
│
├── application/                   # 애플리케이션 계층 (유스케이스)
│   ├── use-cases/                 #   유스케이스 클래스
│   ├── ports/
│   │   ├── in/                    #   Driving Port (진입점 인터페이스)
│   │   └── out/                   #   Driven Port (외부 의존 인터페이스)
│   ├── commands/                  #   커맨드 DTO
│   ├── queries/                   #   쿼리 DTO
│   └── results/                   #   응답 DTO
│
├── infrastructure/                # 인프라 계층 (Adapter 구현)
│   ├── persistence/               #   Prisma Repository + Mapper
│   ├── messaging/                 #   Redis pub/sub Adapter
│   ├── external/                  #   외부 서비스 호출
│   └── http/                      #   NestJS 컨트롤러
│
└── {module}.module.ts             # NestJS 모듈 (DI 바인딩)
```

### 3.2 의존성 규칙

```
Infrastructure → Application → Domain
     ↓                ↓            ↓
  NestJS,          Use Cases     순수 TS
  Prisma,          Port 참조     외부 의존 없음
  Redis                          import 없음
```

- **Domain**: 외부 라이브러리를 절대 import하지 않는다. 순수 TypeScript만 사용.
- **Application**: Domain을 참조한다. Port(인터페이스)를 통해 외부와 소통한다.
- **Infrastructure**: Application과 Domain을 참조한다. Port를 구현(Adapter)한다.

### 3.3 모듈 간 통신 규칙

모놀리스 내부에서도 모듈 간 직접 참조를 최소화한다.

```
# 허용
TasksModule → AgentQueryPort (인터페이스) → AgentsModule이 구현 제공

# 금지
TasksService.constructor(private agentsService: AgentsService)  // 직접 참조
```

**방법**: NestJS DI를 활용한 Port/Adapter 패턴

```typescript
// tasks/application/ports/out/agent-query.port.ts
export interface AgentQueryPort {
  findById(id: string): Promise<{ id: string; name: string } | null>;
}

// tasks/tasks.module.ts
@Module({
  providers: [
    { provide: 'AgentQueryPort', useExisting: AgentsService }, // AgentsModule에서 export한 서비스
  ],
})
export class TasksModule {}
```

### 3.4 코드 예시: Sessions 모듈

#### Domain Layer

```typescript
// sessions/domain/entities/session.entity.ts
export class Session {
  private constructor(
    readonly id: string,
    readonly userId: string,
    readonly agentId: string,
    private _title: string | null,
    private _lastActivityAt: Date,
    readonly createdAt: Date,
  ) {}

  static create(props: CreateSessionProps): Session {
    return new Session(
      generateId(),
      props.userId,
      props.agentId,
      null,
      new Date(),
      new Date(),
    );
  }

  static reconstitute(props: SessionProps): Session {
    return new Session(
      props.id,
      props.userId,
      props.agentId,
      props.title,
      props.lastActivityAt,
      props.createdAt,
    );
  }

  updateTitle(title: string): void {
    if (title.trim().length === 0) {
      throw new SessionValidationError('세션 제목은 비어있을 수 없습니다');
    }
    this._title = title.trim();
    this.touch();
  }

  touch(): void {
    this._lastActivityAt = new Date();
  }

  get title(): string | null {
    return this._title;
  }

  get lastActivityAt(): Date {
    return this._lastActivityAt;
  }
}

// sessions/domain/repositories/session.repository.ts
export interface SessionRepository {
  findById(id: string): Promise<Session | null>;
  findByUserId(userId: string, cursor?: string, limit?: number): Promise<Session[]>;
  findOrCreate(userId: string, agentId: string): Promise<Session>;
  save(session: Session): Promise<Session>;
  delete(id: string): Promise<void>;
  deleteMany(ids: string[], userId: string): Promise<number>;
}
```

#### Application Layer

```typescript
// sessions/application/use-cases/create-session.use-case.ts
export class CreateSessionUseCase {
  constructor(
    private readonly sessionRepo: SessionPersistencePort,
    private readonly agentQuery: AgentQueryPort,
  ) {}

  async execute(command: CreateSessionCommand): Promise<SessionResult> {
    const agent = await this.agentQuery.findById(command.agentId);
    if (!agent) {
      throw new AgentNotFoundError(command.agentId);
    }

    const session = Session.create({
      userId: command.userId,
      agentId: command.agentId,
    });

    const saved = await this.sessionRepo.save(session);
    return SessionResult.from(saved);
  }
}
```

#### Infrastructure Layer

```typescript
// sessions/infrastructure/persistence/prisma-session.repository.ts
@Injectable()
export class PrismaSessionRepository implements SessionPersistencePort {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Session | null> {
    const record = await this.prisma.session.findUnique({ where: { id } });
    return record ? SessionMapper.toDomain(record) : null;
  }

  async save(session: Session): Promise<Session> {
    const data = SessionMapper.toPersistence(session);
    const record = await this.prisma.session.upsert({
      where: { id: session.id },
      create: data,
      update: data,
    });
    return SessionMapper.toDomain(record);
  }
}
```

---

## 4. 프론트엔드 공유 패키지 설계

### 4.1 @orka/query-core

web/admin에서 중복되는 API 클라이언트와 Query hooks를 통합한다.

```typescript
// packages/query-core/src/api-client.ts
export const createApiClient = (baseUrl: string) =>
  ky.create({
    prefixUrl: baseUrl,
    credentials: 'include',
    hooks: {
      afterResponse: [handleApiError],
    },
  });

// packages/query-core/src/queries/use-agents.ts
export const agentKeys = {
  all: ['agents'] as const,
  list: (params?: AgentListParams) => [...agentKeys.all, 'list', params] as const,
  detail: (id: string) => [...agentKeys.all, 'detail', id] as const,
};

export const useAgents = (params?: AgentListParams) =>
  useSuspenseQuery({
    queryKey: agentKeys.list(params),
    queryFn: () => apiClient.get('agents', { searchParams: params }).json<Agent[]>(),
  });

// packages/query-core/src/queries/use-tasks.ts
export const useTasksInfinite = (agentId?: string) =>
  useSuspenseInfiniteQuery({
    queryKey: taskKeys.list({ agentId }),
    queryFn: ({ pageParam }) =>
      apiClient.get('tasks', { searchParams: { cursor: pageParam, agentId } }).json(),
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    initialPageParam: undefined,
  });
```

### 4.2 @orka/auth-kit

인증 로직을 통합한다.

```typescript
// packages/auth-kit/src/use-auth.ts
export const useAuth = () => {
  const store = useAuthStore();

  return {
    user: store.user,
    isLoading: store.isLoading,
    isAuthenticated: !!store.user,
    login: store.login,
    register: store.register,
    logout: store.logout,
    initialize: store.initialize,
  };
};

// packages/auth-kit/src/auth-provider.tsx
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { initialize } = useAuth();

  useEffect(() => {
    initialize();
  }, [initialize]);

  return <>{children}</>;
};
```

### 4.3 @orka/chat-kit

web/admin 공통 채팅 UI를 추출한다.

```typescript
// packages/chat-kit/src/components/message-list.tsx
export const MessageList = ({ messages, isStreaming }: MessageListProps) => (
  <div className="flex flex-col gap-4">
    {messages.map((msg) => (
      <MessageItem key={msg.id} message={msg} />
    ))}
    {isStreaming && <StreamingIndicator />}
  </div>
);

// packages/chat-kit/src/hooks/use-sse-stream.ts
export const useSseStream = (url: string, options?: SseOptions) => {
  // SSE 파서 + 스트리밍 상태 관리
};

// packages/chat-kit/src/components/artifact-renderer.tsx
export const ArtifactRenderer = ({ artifact }: { artifact: TaskArtifact }) => {
  // 아티팩트 타입별 렌더링 (document, spreadsheet, presentation)
};
```

---

## 5. 전환 로드맵

### Phase 1: 클린 아키텍처 적용 + 패키지 추출 (4~6주)

**목표**: 모놀리스 배포를 유지하면서 백엔드 내부 구조 정리 + 프론트엔드 공유 패키지 추출

#### 1.1 백엔드 — 파일럿: Agents 모듈 전환 ✅

- [x] `agents/domain/` 생성: AgentEntity, AgentSkillData, AgentRepositoryPort, ApiKeyRepositoryPort
- [x] `agents/application/` 생성: AgentQueryService, AgentCommandService, ApiKeyService
- [x] `agents/infrastructure/` 생성: PrismaAgentRepository, PrismaApiKeyRepository
- [x] `agents/presentation/` 생성: AgentsController, ApiKeysController, DTOs, Guards 이동
- [x] 기존 `agents.service.ts`, `api-keys.service.ts` 삭제

#### 1.2 백엔드 — 나머지 모듈 순차 전환 ✅

1. **Auth 모듈** ✅: AuthRepositoryPort, JwtStrategy→infrastructure, Guards/Decorators→presentation
2. **Tasks 모듈** ✅: CQRS (TaskQueryService/TaskCommandService), TaskRepositoryPort, 상태 머신→domain
3. **Plans 모듈** ✅: PlanRepositoryPort + UsageRepositoryPort, Guards→presentation
4. **Sessions 모듈** ✅: SessionRepositoryPort, 순수 함수(serializer)→domain
5. **SDUI 모듈** ✅: SDUIDataPort 추출, DatabaseService 제거
6. **Agent Executor** ✅: DatabaseService→AgentQueryService/AgentCommandService
7. **Orchestrator/Resolver** ✅: DatabaseService→AgentQueryService
8. **유지 (리팩토링 불필요)**: A2A (이미 서비스 레이어 통해 접근), Export (순수 변환), LLM (인프라), File Upload (인프라)

#### 1.3 백엔드 — Global 모듈 의존 제거 ✅

- [x] `DatabaseService` 직접 사용을 Port 기반 Repository로 교체 (모든 도메인 모듈)
- [x] `RedisService` 직접 사용을 Port로 교체: `EventPublisherPort`, `EventSubscriberPort`, `CachePort`
- [x] 각 모듈이 자체 Port를 정의하고, 인프라 계층에서 구현
- [x] 공유 Port: `shared/ports/` (EventPublisher, EventSubscriber, Cache)
- [x] Redis 어댑터: `redis/redis-event-publisher.adapter.ts`, `redis-event-subscriber.adapter.ts`, `redis-cache.adapter.ts`

#### 1.4 프론트엔드 — 공유 패키지 추출

- [ ] `packages/query-core` 생성: 공유 API client, TanStack Query hooks 추출
- [ ] `packages/auth-kit` 생성: web/admin 공통 인증 로직 추출
- [ ] `packages/chat-kit` 생성: web/admin 공통 채팅 UI 추출
- [ ] web/admin에서 추출한 패키지 import으로 전환
- [ ] 중복 코드 제거 확인

---

### Phase 2: CQRS + 이벤트 기반 통신 도입 (3~4주)

**목표**: 모듈 간 직접 의존을 이벤트/메시지 기반으로 전환

#### 2.1 NestJS CQRS 인프라 + 도메인 이벤트

- [x] `@nestjs/cqrs` 패키지 추가, DomainEvent 베이스 클래스
- [x] Task 도메인 이벤트: TaskCreatedEvent, TaskCompletedEvent, TaskCanceledEvent, TaskFailedEvent
- [x] Agent 도메인 이벤트: AgentCreatedEvent, AgentUpdatedEvent
- [x] TaskCommandService/AgentCommandService → EventBus 발행
- [x] TaskCompletedHandler (PlansModule) — 이벤트 기반 사용량 추적

#### 2.2 이벤트 기반 실행 디커플링 (Hybrid 접근)

> **아키텍처 결정:** CommandBus/QueryBus 전면 도입 대신, 기존 Service + EventBus 하이브리드 유지.
> A2A/Conversation은 동기 요청-응답 흐름이라 Command 패턴 이점이 없음.
> 실질적 가치는 도메인 이벤트를 통한 크로스모듈 사이드이펙트 분리.

- [x] TaskCreatedEvent 확장 — userMessage, messageParts 필드 추가
- [x] TaskResumedEvent 신규 — INPUT_REQUIRED→WORKING 전환 시 실행 재개 이벤트
- [x] ExecuteOnTaskEventHandler 신규 — TaskCreatedEvent/TaskResumedEvent → executeAsync() 트리거
- [x] A2AService에서 AgentExecutorService 직접 의존 제거 (이벤트 기반 전환)
- [x] ConversationController에서 AgentExecutorService 직접 의존 제거 (이벤트 기반 전환)
- [x] ConversationController에서 UsageService 중복 호출 제거 (TaskCompletedHandler에 위임)
- [x] TaskFailedHandler (PlansModule) — 실패 로깅 + 관찰성
- [x] TaskCanceledHandler (PlansModule) — 취소 로깅 + 관찰성

#### 2.3 이벤트 스토어 (선택사항 — 미진행)

- [ ] Task 상태 변경을 이벤트 소싱으로 전환 검토
- [ ] TaskStatusHistory를 이벤트 스토어로 활용

---

### Phase 3: MSA 전환 (조건부 — 필요 시에만)

> **주의**: 이 Phase는 즉시 실행하지 않는다. 아래 조건 충족 시에만 진행한다.

Phase 1~2가 완료되면 모듈 간 경계가 명확해져 있으므로, 필요 시 서비스를 추출하기 쉬운 상태가 된다.

#### 전환 트리거 조건 (2개 이상 해당 시)

- [ ] 팀이 3명 이상의 백엔드 개발자로 구성
- [ ] 특정 모듈(예: LLM)의 독립적 스케일링이 필요
- [ ] 배포 빈도가 주 3회 이상이며 모듈 간 배포 충돌 발생
- [ ] 서비스 장애 격리가 필요 (LLM 장애가 전체 시스템에 영향)

#### 추출 우선순위

Phase 1~2에서 Port/Adapter로 정리가 끝나 있으므로, 추출 시 변경 범위가 최소화된다.

1. **LLM Gateway** (가장 독립적, stateless) → `apps/llm-gateway/`
2. **Export Service** (MinIO 의존, 비동기 처리) → `apps/export-service/`
3. **Auth Service** (인증 분리) → `apps/auth-service/`
4. **Agent Service** (핸들러 포함) → `apps/agent-service/`
5. **Task Service** (잔여 — 세션, A2A 포함) → `apps/server/` 축소

#### MSA 전환 시 추가 작업

- [ ] Docker Compose에 서비스별 컨테이너 정의
- [ ] 서비스 간 gRPC 통신 설정 (`@nestjs/microservices`)
- [ ] Redis Streams 메시지 브로커 도입
- [ ] DB 분리: `packages/prisma-auth/`, `prisma-agent/`, `prisma-task/`
- [ ] API Gateway 서비스 생성 (`apps/gateway/`)

---

## 6. 모노레포 최종 구조 (Phase 1~2 완료 후)

```
orka/
├── apps/
│   ├── server/                # NestJS 모놀리스 (클린 아키텍처 적용 완료)
│   │   └── src/
│   │       ├── shared/
│   │       │   └── ports/            # 크로스커팅 Port (EventPublisher, EventSubscriber, Cache)
│   │       │
│   │       ├── agents/               # ✅ 클린 아키텍처 적용
│   │       │   ├── domain/           #   AgentEntity, AgentRepositoryPort, ApiKeyRepositoryPort
│   │       │   ├── application/      #   AgentQueryService, AgentCommandService, ApiKeyService
│   │       │   ├── infrastructure/   #   PrismaAgentRepository, PrismaApiKeyRepository
│   │       │   ├── presentation/     #   AgentsController, ApiKeysController, DTOs, Guards
│   │       │   └── agents.module.ts
│   │       │
│   │       ├── auth/                 # ✅ 클린 아키텍처 적용
│   │       │   ├── domain/           #   AuthRepositoryPort, auth.types
│   │       │   ├── application/      #   AuthService
│   │       │   ├── infrastructure/   #   PrismaAuthRepository, JwtStrategy, GoogleStrategy
│   │       │   ├── presentation/     #   AuthController, Guards, Decorators, DTOs
│   │       │   └── auth.module.ts
│   │       │
│   │       ├── tasks/                # ✅ 클린 아키텍처 + CQRS 적용
│   │       │   ├── domain/           #   TaskEntity, TaskRepositoryPort, 상태 머신, serializer
│   │       │   ├── application/      #   TaskQueryService, TaskCommandService
│   │       │   ├── infrastructure/   #   PrismaTaskRepository
│   │       │   ├── presentation/     #   TasksController, DTOs
│   │       │   └── tasks.module.ts
│   │       │
│   │       ├── sessions/             # ✅ 클린 아키텍처 적용
│   │       │   ├── domain/           #   SessionRepositoryPort, session.serializer
│   │       │   ├── application/      #   SessionsService
│   │       │   ├── infrastructure/   #   PrismaSessionRepository
│   │       │   ├── presentation/     #   SessionsController, DTOs
│   │       │   └── sessions.module.ts
│   │       │
│   │       ├── plans/                # ✅ 클린 아키텍처 적용
│   │       │   ├── domain/           #   PlanRepositoryPort, UsageRepositoryPort
│   │       │   ├── application/      #   PlansService, UsageService
│   │       │   ├── infrastructure/   #   PrismaPlanRepository, PrismaUsageRepository
│   │       │   ├── presentation/     #   PlansController, UsageLimitGuard, DTOs
│   │       │   └── plans.module.ts
│   │       │
│   │       ├── sdui/                 # ✅ Port 적용
│   │       │   ├── domain/           #   SDUIDataPort
│   │       │   ├── infrastructure/   #   PrismaSDUIDataRepository
│   │       │   └── sdui.module.ts
│   │       │
│   │       ├── a2a/                  # 프로토콜 레이어 (서비스 통해 접근, DB 직접 의존 없음)
│   │       ├── agent-executor/       # 실행 엔진 (AgentQueryService/CommandService 사용)
│   │       ├── agent-handlers/       # 11종 핸들러 (서비스 레이어 사용)
│   │       ├── output-agent/         # 출력 파이프라인
│   │       ├── export/               # 문서 변환 (순수 변환, DB 의존 없음)
│   │       │
│   │       ├── crypto/               # 유틸
│   │       ├── database/             # Prisma wrapper (Repository에서만 사용)
│   │       ├── file-upload/          # MinIO
│   │       ├── llm/                  # LLM 프로바이더
│   │       ├── redis/                # Redis 서비스 + Port 어댑터 (EventPublisher, EventSubscriber, Cache)
│   │       │
│   │       ├── app.module.ts
│   │       └── main.ts
│   │
│   ├── web/                   # 사용자 앱 SPA (구조 유지)
│   ├── admin/                 # 관리자 앱 SPA (구조 유지)
│   └── mobile/                # React Native Expo (구조 유지)
│
├── packages/
│   ├── prisma/                # 단일 DB 스키마 (변경 없음)
│   │
│   ├── a2a-types/             # A2A 타입 (기존)
│   ├── a2a-client/            # A2A Client SDK (기존)
│   ├── sdui-types/            # SDUI 타입 (기존)
│   ├── types/                 # 공유 타입 (기존)
│   │
│   ├── ui/                    # 디자인 시스템 (기존)
│   ├── tokens/                # CSS 디자인 토큰 (기존)
│   ├── utils/                 # 유틸리티 (기존)
│   ├── bridge/                # WebView 브릿지 (기존)
│   ├── tsconfig/              # TS 설정 (기존)
│   │
│   ├── query-core/            # (NEW) 공유 Query hooks + API client
│   ├── auth-kit/              # (NEW) 공유 인증 로직
│   └── chat-kit/              # (NEW) 공유 채팅 UI
│
├── docker/
│   └── docker-compose.yml     # PostgreSQL + Redis + MinIO
│
└── turbo.json
```

---

## 7. 기술 선택

| 항목 | 선택 | 이유 |
|------|------|------|
| **아키텍처** | 모듈러 모놀리스 + 클린 아키텍처 | 로컬 배포 환경에 적합, MSA 전환 준비 완료 상태 유지 |
| **모듈 간 통신** | NestJS CQRS (`@nestjs/cqrs`) | 모놀리스 내 이벤트 기반 느슨한 결합 |
| **데이터 접근** | Repository 패턴 (Port/Adapter) | 도메인과 인프라 분리, 테스트 용이 |
| **DB** | Prisma (단일 스키마 유지) | 로컬 배포에서 DB 분리 불필요 |
| **실시간** | Redis pub/sub (기존 유지) | 추가 인프라 불필요 |
| **프론트 상태** | TanStack Query + Zustand | 기존 스택 유지 |
| **프론트 공유** | 모노레포 내 packages/ | MFE 없이 코드 재사용 |
| **빌드** | pnpm + Turbo | 영향 범위만 빌드, 캐싱 |
| **배포** | Docker Compose (로컬) | 단일 머신 배포 |

---

## 8. 리스크 및 대응

| 리스크 | 영향 | 대응 |
|--------|------|------|
| **리팩토링 중 기능 회귀** | 기존 동작 깨짐 | 모듈 단위 전환, 전환 전 통합 테스트 작성 |
| **개발 속도 일시 저하** | 전환 기간 중 신규 기능 지연 | Agents(가장 단순)부터 파일럿 → 나머지 순차 전환 |
| **과도한 추상화** | 작은 모듈에 3계층이 오버헤드 | crypto, sdui 등 단순 모듈은 현재 구조 유지 |
| **공유 패키지 관리 부담** | query-core 변경이 web/admin 동시 영향 | pnpm catalog으로 버전 통일, Turbo 영향 범위 빌드 |
| **Port 인터페이스 과잉** | 인터페이스만 늘어나고 구현은 하나 | 구현이 1개인 Port는 심플하게 유지, 테스트 시 Mock만 가능하면 충분 |

---

## 9. Phase 전환 후 기대 효과

### Phase 1~2 완료 시

| 항목 | Before | After |
|------|--------|-------|
| **테스트** | 서비스 클래스 전체 모킹 필요 | 도메인 엔티티 단위 테스트 (의존성 0) |
| **도메인 로직 위치** | NestJS 서비스 내부 (Prisma 호출과 혼재) | 순수 TS 클래스 (프레임워크 무관) |
| **모듈 간 의존** | 직접 import (TasksService → AgentsService) | Port 인터페이스 or CQRS 버스 |
| **코드 중복** | web/admin 각각 chat, auth, query 구현 | packages/query-core, auth-kit, chat-kit 공유 |
| **MSA 전환 준비** | 서비스 추출 시 대규모 리팩토링 필요 | Port/Adapter 경계가 있어 추출 비용 최소화 |
