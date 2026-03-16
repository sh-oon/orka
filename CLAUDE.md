# CLAUDE.md

## Project Overview

Orka — A2A(Agent-to-Agent) 프로토콜 기반 SaaS 플랫폼. TypeScript 모노레포(pnpm + Turbo).

## Tech Stack

- **Backend:** NestJS 10, Prisma (PostgreSQL 16), Redis 7 (ioredis), JWT + Passport
- **Frontend:** React 19, Vite 6, React Router 7, Tailwind CSS 4, TanStack React Query, Zustand
- **Mobile:** React Native (Expo 54, Expo Router v6)
- **Infra:** Docker Compose, pnpm 10.28.2 (catalog), Turbo, Biome 2.x
- **Language:** TypeScript (strict mode), Node >= 20
- **LLM:** OpenAI, Anthropic, Google Generative AI, Tavily

## Monorepo Structure

```
apps/server          # NestJS API (port 4000)
apps/admin           # React SPA - 관리자 대시보드 (port 3000)
apps/client          # React SPA - 사용자 앱 (@orka/app, port 3100)
apps/mobile          # React Native Expo 앱 (@orka/mobile)
packages/prisma      # Prisma schema & generated client
packages/a2a-types   # A2A 프로토콜 타입 (agent-card, json-rpc, message, task, streaming, sdui, error)
packages/a2a-client  # A2A protocol client SDK (A2AClient class)
packages/sdui-types  # SDUI 컴포넌트 트리 타입 (blocks, actions, schema, version)
packages/query-core  # 공유 TanStack Query 인프라 (createApiClient, query keys, 타입, 무한 쿼리)
packages/auth-kit    # 공유 인증 로직 (createAuthStore, userSchema, onAuthChange 콜백)
packages/chat-kit    # 공유 SSE 파싱 (parseSSEChunk, useSSEStream, SSE 타입)
packages/ui          # React UI 컴포넌트 라이브러리 (45+ components, Storybook)
packages/utils       # 유틸리티 (cn, cva, debounce, formatDate)
packages/tokens      # CSS 디자인 토큰 (tokens.css, semantic.css, typography.css)
packages/tsconfig    # Shared TS configs (base, nestjs, vite-react, react-library)
docker/              # docker-compose.yml (PostgreSQL + Redis), Storybook compose
```

## Commands

```bash
pnpm dev              # Start all apps except mobile (Turbo)
pnpm dev:admin        # Admin dashboard only
pnpm dev:client       # Client app only (port 3100)
pnpm dev:server       # Server only (port 4000)
pnpm dev:app          # Server + Client
pnpm dev:mobile       # Mobile (Expo)
pnpm dev:mobile:ios   # iOS simulator
pnpm dev:mobile:android # Android simulator
pnpm dev:db           # Docker up + Prisma generate + push
pnpm dev:storybook    # Storybook in Docker
pnpm build            # Build all packages
pnpm lint             # Biome check
pnpm lint:fix         # Biome check --write --unsafe
pnpm format           # Biome format --write
pnpm db:generate      # Generate Prisma client
pnpm db:migrate       # Run Prisma migrations (dev)
pnpm db:push          # Push schema to DB (prototyping)
pnpm db:studio        # Open Prisma Studio
```

## Package Scope

Internal packages use `@orka/` scope:
- `@orka/types`, `@orka/ui`, `@orka/prisma`, `@orka/client`
- `@orka/query-core`, `@orka/auth-kit`, `@orka/chat-kit`
- `@orka/utils`, `@orka/sdui-types`, `@orka/tokens`
- `@orka/tsconfig`

## Server Modules (apps/server/src)

```
a2a/             # A2A 프로토콜 구현
agent-executor/  # 에이전트 실행 엔진
agent-handlers/  # 에이전트 커맨드 핸들러
agents/          # 에이전트 CRUD
auth/            # JWT + Google OAuth 인증
crypto/          # 암호화 유틸리티
database/        # DatabaseService (Prisma wrapper)
file-upload/     # 파일 업로드 (Multer, MinIO)
llm/             # LLM 프로바이더 (OpenAI, Anthropic, Google)
plans/           # 플랜/구독 관리
redis/           # Redis pub/sub 서비스
sdui/            # Server-Driven UI
tasks/           # 태스크 관리
```

## Coding Conventions

### File Naming
- **kebab-case** for all filenames: `create-agent.dto.ts`, `jwt-auth.guard.ts`, `dashboard-layout.tsx`
- NestJS pattern: `[feature].controller.ts`, `[feature].service.ts`, `[feature].module.ts`
- DTOs: `dto/[action]-[entity].dto.ts`
- Guards: `guards/[name].guard.ts`

### NestJS (Backend)
- Feature-based module structure: controller + service + module + dto/ + guards/
- Constructor injection: `constructor(private db: DatabaseService) {}`
- NestJS built-in exceptions: `NotFoundException`, `BadRequestException`, `UnauthorizedException`, `ConflictException`
- class-validator decorators on DTOs for validation
- Guards applied at controller level: `@UseGuards(JwtAuthGuard)`
- `useImportType` off for server (decorators require runtime imports)

### React (Frontend)
- Functional components only, hooks for state/effects
- Path alias: `@/*` → `./src/*`
- State: TanStack React Query (서버 상태) + Zustand (클라이언트 상태)
- HTTP client: Ky (credentials: include)
- Auth via HTTP-only session cookies (`orka_session`)
- Uses `data-test-id` attributes for testing
- Semantic HTML with ARIA attributes
- Frontend structure: pages(or features)/, hooks/, layouts/, lib/, queries/, schemas/, shared/, stores/

### UI Components (@orka/ui)
- 45+ components: Button, Input, TextField, PasswordField, Textarea, Select, Checkbox, Radio, AutoComplete, Dialog, DropdownMenu, Tabs, Accordion, DatePicker, Pagination, BottomSheet, Table, Badge, Chip, Tag, Alert, Toast, Tooltip, Spinner, Skeleton, Progress, Flex, Grid, Space, Divider, Breadcrumb, EmptyState, TopLayout 등
- Built with Tailwind CSS 4, dark mode support (`dark:` prefix)
- CVA (Class Variance Authority) for variant management (@orka/utils)
- cn() utility for class merging (@orka/utils)
- Storybook v10 for component documentation
- Vitest for component testing

### Formatting (Biome 2.x)
- Single quotes, semicolons, trailing commas (ES5)
- Line width: 100, indent: 2 spaces
- Arrow parens: always
- Organize imports: react → packages → @orka → alias → relative → types
- Config: `biome.json` (root)
- Pre-commit: husky + lint-staged (biome check --write)

### TypeScript
- `strict: true` in all configs
- Use `import type` for type-only imports (server 제외 — decorator 호환)
- Explicit type annotations for function parameters
- pnpm catalog for shared dependency versions

## Security Rules

- **절대로 `.env` 파일을 읽지 말 것.** `.env`, `.env.*` 등 환경변수 파일은 어떤 상황에서도 Read, cat, Bash 등 어떤 도구로든 읽기 금지. 내용을 출력하거나 참조하는 것도 금지.

## Architecture Notes

- **A2A Protocol:** JSON-RPC 2.0 over HTTP, SSE for streaming
- **Real-time:** Redis pub/sub, channel pattern `a2a:{agentId}:{taskId}`
- **Task States:** SUBMITTED → WORKING → INPUT_REQUIRED | COMPLETED | CANCELED | FAILED
- **SDUI:** Backend sends component trees (blocks + actions), frontend renders recursively. 타입은 @orka/sdui-types에 정의
- **Auth:** JWT for API auth, API keys (bcrypt hashed) for agent access, Google OAuth 지원
- **LLM Integration:** Multi-provider (OpenAI, Anthropic, Google), agent-executor가 LLM 호출 관리
- **File Storage:** MinIO (S3-compatible) for file uploads
- **Design Tokens:** @orka/tokens에서 CSS custom properties로 관리 (tokens, semantic, typography)
- **CQRS:** @nestjs/cqrs EventBus로 모듈 간 이벤트 기반 통신. TaskCreated/TaskResumed → 실행 트리거, TaskCompleted → PlansModule 사용량 기록 등
- **현재 Phase:** Phase 2 완료. Phase 1(백엔드 클린 아키텍처) 완료, Phase 1.4(프론트엔드 공유 패키지: query-core, auth-kit, chat-kit) 완료, Phase 2(CQRS + 이벤트 기반 실행 디커플링) 완료. 상세: `docs/architecture/msa-clean-architecture-plan.md`

## AI Context (`.claude/ai-context/`) — 역할별 컨텍스트 로딩

지식 기반 컨텍스트. 역할에 따라 로딩 전략이 다르다. 상세 규칙은 `.claude/rules/ai-context.md` 참조.

| 역할 | 로딩 전략 | 로딩 대상 | 목적 |
|------|----------|----------|------|
| **PO** | 선택적 지연로딩 | CLAUDE.md만 | 비즈니스 소통, 비개발자 답변 |
| **TPM** | 선택적 지연로딩 | CLAUDE.md + `domain-overview.md` (9개 BC) | 아키텍처 파악, 필요시 지연로딩 |
| **Backend** | 완전 로딩 | `domain-overview.md` + 대상 서비스의 모든 문서 | 깊은 기술 이해 기반 설계·개발 |
| **Frontend** | 완전 로딩 | `frontend/*` | UI/UX 집중 설계·개발 |
| **Infra** | 선택적 지연로딩 | `infra/*` + MCP API 인터페이스 | 개발팀 운영 효율화 |

### 디렉토리 구조

```
.claude/ai-context/
├── domain-overview.md              # 9개 바운디드 컨텍스트 전체 개요
├── services/                       # 서비스별 상세 문서 (Backend 완전 로딩)
│   ├── auth/                       #   data-model, api-spec, event-spec
│   ├── agent/                      #   data-model, api-spec, event-spec
│   ├── task/                       #   data-model, api-spec, event-spec
│   ├── llm-gateway/                #   external-integration
│   ├── export/                     #   external-integration
│   ├── a2a/                        #   protocol-spec
│   ├── agent-executor/             #   handler-spec
│   ├── file-upload/                #   external-integration
│   └── redis/                      #   event-spec
├── frontend/                       # Frontend 전용
│   ├── architecture.md
│   ├── component-catalog.md
│   └── state-management.md
└── infra/                          # Infra 전용
    ├── aws-spec.md
    └── monitoring-spec.md
```

## Skills (`.claude/skills/`) — 행동 기반 워크플로우

| 스킬 | 트리거 | 용도 |
|------|--------|------|
| `/develop` | `TICKET-123` | 티켓 기반 개발: 분석 → 개발 → 테스트 → PR |
| `/deploy` | `v1.2.0` | 운영 배포: 태그 → 배포 요청서 → Slack 알림 |
