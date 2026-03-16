# apps/server

NestJS 10 기반 A2A 프로토콜 API 서버. 포트 4000.

## Commands

```bash
pnpm dev:server       # nest start --watch
pnpm build            # nest build
```

## Module Structure (Phase 1 — 클린 아키텍처 적용 완료)

도메인 모듈은 4계층 구조: `domain/` → `application/` → `infrastructure/` → `presentation/`

```
src/
├── shared/ports/     # 크로스커팅 Port (EventPublisher, EventSubscriber, Cache)
├── agents/           # 에이전트 CRUD + API keys (AgentRepositoryPort, ApiKeyRepositoryPort)
├── auth/             # JWT + Google OAuth (AuthRepositoryPort)
├── tasks/            # 태스크 관리 — CQRS (TaskQueryService/TaskCommandService, TaskRepositoryPort)
├── sessions/         # 세션 관리 (SessionRepositoryPort)
├── plans/            # 플랜/사용량 (PlanRepositoryPort, UsageRepositoryPort)
├── sdui/             # Server-Driven UI (SDUIDataPort)
├── a2a/              # A2A 프로토콜 (JSON-RPC 2.0, SSE streaming)
├── agent-executor/   # 에이전트 실행 엔진
├── agent-handlers/   # 에이전트별 핸들러 (general-chat, doc-generator, sprint-planner 등)
├── crypto/           # 암호화 유틸리티
├── database/         # DatabaseService (Prisma wrapper — Repository에서만 사용)
├── export/           # 문서 변환 (PPTX, DOCX, XLSX)
├── file-upload/      # Multer + MinIO
├── llm/              # LLM 프로바이더 (OpenAI, Anthropic, Google, OpenRouter, vLLM)
├── output-agent/     # 출력 파이프라인
├── redis/            # Redis 서비스 + Port 어댑터
├── app.module.ts
└── main.ts
```

## Conventions

- Feature-based module: `controller + service + module + dto/ + guards/`
- Constructor injection: `constructor(private db: DatabaseService) {}`
- NestJS built-in exceptions: `NotFoundException`, `BadRequestException` 등
- class-validator 데코레이터로 DTO 검증
- Guards: `@UseGuards(JwtAuthGuard)` 컨트롤러 레벨 적용
- `useImportType` off — 데코레이터 호환을 위해 런타임 import 사용
- TSConfig: `@orka/tsconfig/nestjs.json` 확장

## File Naming

- `[feature].controller.ts`, `[feature].service.ts`, `[feature].module.ts`
- DTOs: `dto/[action]-[entity].dto.ts`
- Guards: `guards/[name].guard.ts`

## Key Patterns

- A2A Protocol: JSON-RPC 2.0 over HTTP, SSE for streaming
- Real-time: Redis pub/sub, channel `a2a:{agentId}:{taskId}`
- Task states: SUBMITTED → WORKING → INPUT_REQUIRED | COMPLETED | CANCELED | FAILED
- Auth: JWT (API), API keys (bcrypt hashed, agent access), Google OAuth
- File storage: MinIO (S3-compatible)
- LLM: Multi-provider, agent-executor가 호출 관리

## Dependencies

- NestJS 10, Passport + JWT, @nestjs/platform-express
- @orka/prisma (PostgreSQL 16), ioredis
- OpenAI, Anthropic, Google Generative AI, Tavily
- Multer + MinIO, class-validator, class-transformer

## Security

- `.env` 파일 절대 읽지 말 것
