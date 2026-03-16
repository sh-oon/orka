# Domain Overview — Orka 전체 바운디드 컨텍스트 (9개)

> TPM/Backend 공통 참조. 프로젝트의 도메인 구조와 서비스 간 관계를 정의한다.

## 현재 아키텍처 Phase

**Phase 0 → Phase 1 전환 중:** 모놀리식 NestJS 서버, 단일 Prisma 스키마
- **완료:** Agents 모듈 — 클린 아키텍처 (domain/application/infrastructure/presentation), Repository Port 패턴 적용
- **완료:** Tasks 모듈 — 클린 아키텍처, CQRS (TaskQueryService/TaskCommandService), Repository Port 패턴 적용
- **완료:** Auth 모듈 — 클린 아키텍처, AuthRepositoryPort, JwtStrategy→infrastructure, Guards/Decorators→presentation
- **완료:** Plans 모듈 — 클린 아키텍처, PlanRepositoryPort + UsageRepositoryPort, Guards→presentation
- **완료:** Sessions 모듈 — 클린 아키텍처, SessionRepositoryPort, 순수 함수(serializer)→domain
- **완료:** SDUI 모듈 — SDUIDataPort 추출, DatabaseService 제거
- **완료:** Agent Executor — DatabaseService 제거, AgentQueryService/AgentCommandService 사용
- **완료:** Orchestrator/Resolver — DatabaseService 제거, AgentQueryService 사용
- **완료:** RedisService → Port 추상화 (EventPublisherPort, EventSubscriberPort, CachePort)
- **유지:** A2A, Export, LLM, File Upload — 이미 서비스 레이어 통해 접근하거나 인프라 모듈로 리팩토링 불필요

## 플랫폼 개요

Orka는 **A2A(Agent-to-Agent) 프로토콜 기반 SaaS 플랫폼**. 사용자가 AI 에이전트를 생성·관리·실행하고, 에이전트 간 통신을 통해 복합 작업을 수행한다.

---

## 9개 바운디드 컨텍스트

### 1. Auth — 인증/인가 + 플랜

| 항목 | 내용 |
|------|------|
| 현재 모듈 | `auth/`, `plans/` |
| 목표 서비스 | Auth Service |
| 엔티티 | User, OAuthAccount, ApiKey, Plan, PlanAgent, UsageRecord |
| 핵심 정책 | JWT 발급/검증, Google OAuth, API Key(bcrypt 해시), 플랜별 일일/월간 사용량 제한 |

### 2. Agent — 에이전트 관리

| 항목 | 내용 |
|------|------|
| 현재 모듈 | `agents/` |
| 목표 서비스 | Agent Service |
| 엔티티 | Agent, AgentSkill |
| 핵심 정책 | CRUD, AgentCard 제공, 소유자/public 접근 제어, isActive=false이면 실행 불가 |

### 3. Task — 태스크 상태 관리

| 항목 | 내용 |
|------|------|
| 현재 모듈 | `tasks/` |
| 목표 서비스 | Task Service |
| 엔티티 | Task, TaskMessage, TaskArtifact, TaskStatusHistory |
| 핵심 정책 | 상태 머신(SUBMITTED→WORKING→COMPLETED/FAILED/CANCELED/INPUT_REQUIRED), 세션 기반 대화, 아티팩트 청크 스트리밍 |

### 4. LLM Gateway — LLM 프로바이더 추상화

| 항목 | 내용 |
|------|------|
| 현재 모듈 | `llm/` |
| 목표 서비스 | LLM Gateway (Stateless) |
| 엔티티 | 없음 (로그만) |
| 핵심 정책 | 멀티 프로바이더(OpenAI, Anthropic, Gemini, vLLM), 스트리밍/JSON 모드, 토큰 사용량 추적 |

### 5. Export — 출력/변환

| 항목 | 내용 |
|------|------|
| 현재 모듈 | `export/`, `output-agent/`, `sdui/` |
| 목표 서비스 | Export Service |
| 엔티티 | 없음 (MinIO 파일) |
| 핵심 정책 | 출력 파이프라인(Processor→Renderer→SDUI), PPTX/DOCX/XLSX 변환, SDUI 컴포넌트 트리 |

### 6. A2A — 프로토콜 엔드포인트

| 항목 | 내용 |
|------|------|
| 현재 모듈 | `a2a/` |
| 목표 | Task Service에 통합 |
| 핵심 정책 | JSON-RPC 2.0 over HTTP, SSE 스트리밍, method: message/send, tasks/get, tasks/cancel |

### 7. Agent Executor — 에이전트 실행 엔진

| 항목 | 내용 |
|------|------|
| 현재 모듈 | `agent-executor/`, `agent-handlers/` |
| 목표 | Task Service에 통합 |
| 핵심 정책 | 핸들러 레지스트리, 비동기 실행(setImmediate), general-chat/orchestrator/web-search 등 10+ 핸들러 |

### 8. File Upload — 파일 저장소

| 항목 | 내용 |
|------|------|
| 현재 모듈 | `file-upload/` |
| 목표 | Export Service에 통합 |
| 핵심 정책 | MinIO(S3 호환), Multer 업로드, 이미지/문서 저장 |

### 9. Redis — 실시간 이벤트

| 항목 | 내용 |
|------|------|
| 현재 모듈 | `redis/` |
| 목표 | 공유 인프라 (Redis Streams/NATS로 전환) |
| 핵심 정책 | Pub/Sub 채널 `a2a:{agentId}:{taskId}`, SSE 스트리밍 브릿지 |

---

## 도메인 간 관계

```
User ──┬── Agent ──── AgentSkill
       │      └───── Task ──┬── TaskMessage
       │                    ├── TaskArtifact
       │                    └── TaskStatusHistory
       ├── Plan ──── PlanAgent
       ├── ApiKey
       ├── OAuthAccount
       └── UsageRecord
```

## A2A 프로토콜 흐름

```
Client → POST /a2a/:agentId (JSON-RPC 2.0)
  → A2AService.handleJsonRpc()
    → method: "message/send"
      → TasksService.createOrResume()
      → AgentExecutor.executeAsync() [비동기, setImmediate]
        → HandlerRegistry.getHandler(agent)
        → Handler.handle(task, messages)
        → LLM 호출
        → OutputAgentService.process(result)
        → TasksService.updateState()
        → Redis pub/sub → SSE 스트리밍
```

## 서비스 간 통신 (목표 Phase 3)

```
동기 (gRPC):  Task → Agent, Task → LLM Gateway, Task → Export, Gateway → Auth
비동기 (Event): Task → Event Bus → Auth(사용량), Export(후처리), Agent(통계)
```

## 서비스별 문서 위치

각 서비스의 상세 문서는 `ai-context/services/{service}/`에 위치:
- `data-model.md` — 엔티티 정의
- `api-spec.json` — API 엔드포인트
- `event-spec.json` — 발행/구독 이벤트
- `external-integration.md` — 외부 연동
