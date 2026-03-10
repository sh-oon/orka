# apps/server

NestJS 10 기반 A2A 프로토콜 API 서버. 포트 4000.

## Commands

```bash
pnpm dev:server       # nest start --watch
pnpm build            # nest build
```

## Module Structure

```
src/
├── a2a/              # A2A 프로토콜 (JSON-RPC 2.0, SSE streaming)
├── agent-executor/   # 에이전트 실행 엔진
├── agent-handlers/   # 에이전트별 핸들러 (general-chat, doc-generator, sprint-planner 등)
├── agents/           # 에이전트 CRUD + API keys
├── auth/             # JWT + Google OAuth (Passport)
├── crypto/           # 암호화 유틸리티
├── database/         # DatabaseService (Prisma wrapper)
├── file-upload/      # Multer + MinIO
├── llm/              # LLM 프로바이더 (OpenAI, Anthropic, Google, OpenRouter, vLLM)
├── plans/            # 플랜/구독/사용량 관리
├── redis/            # Redis pub/sub
├── sdui/             # Server-Driven UI
├── tasks/            # 태스크 관리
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
