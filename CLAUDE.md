# CLAUDE.md

## Project Overview

A2A-SaaS — A2A(Agent-to-Agent) 프로토콜 기반 SaaS 플랫폼. TypeScript 모노레포(pnpm + Turbo).

## Tech Stack

- **Backend:** NestJS 10, Prisma (PostgreSQL 16), Redis 7 (ioredis), JWT + Passport
- **Frontend:** React 19, Vite 6, React Router 7, Tailwind CSS 4
- **Infra:** Docker Compose, pnpm 10.28.2, Turbo
- **Language:** TypeScript (strict mode)

## Monorepo Structure

```
apps/server          # NestJS API (port 4000)
apps/admin           # React SPA (port 3000, proxy → 3001)
packages/prisma      # Prisma schema & generated client
packages/a2a-types   # Shared TypeScript types
packages/a2a-client  # A2A protocol client SDK
packages/ui          # React UI component library
packages/eslint-config  # Shared ESLint configs
packages/tsconfig    # Shared TypeScript configs
docker/              # docker-compose.yml (PostgreSQL + Redis)
```

## Commands

```bash
pnpm dev              # Start all apps (Turbo)
pnpm build            # Build all packages
pnpm lint             # Lint all packages
pnpm format           # Prettier format all files
pnpm db:generate      # Generate Prisma client
pnpm db:migrate       # Run Prisma migrations (dev)
pnpm db:push          # Push schema to DB (prototyping)
pnpm db:studio        # Open Prisma Studio
```

## Package Scope

Internal packages use `@a2a/` scope:
- `@a2a/types`, `@a2a/ui`, `@a2a/prisma`, `@a2a/client`
- `@a2a/tsconfig`, `@a2a/eslint-config`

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

### React (Frontend)
- Functional components only, hooks for state/effects
- Path alias: `@/*` → `./src/*`
- State pattern: `useState` with loading/error states
- Effect cleanup with `cancelled` flag pattern
- `api<T>()` fetch wrapper in `lib/api.ts` (credentials: include)
- Auth via HTTP-only session cookies (`a2a_session`)
- Uses `data-test-id` attributes for testing
- Semantic HTML with ARIA attributes

### UI Components (@a2a/ui)
- Exports: Button, Input, Card, Badge, Table, Dialog, Toast
- Built with Tailwind CSS, dark mode support (`dark:` prefix)
- Variants: primary, secondary, danger, ghost

### Formatting (Biome)
- Single quotes, semicolons, trailing commas (ES5)
- Line width: 100, indent: 2 spaces
- Arrow parens: always
- Config: `biome.json` (root)

### TypeScript
- `strict: true` in all configs
- Use `import type` for type-only imports
- Explicit type annotations for function parameters

## Security Rules

- **절대로 `.env` 파일을 읽지 말 것.** `.env`, `.env.*` 등 환경변수 파일은 어떤 상황에서도 Read, cat, Bash 등 어떤 도구로든 읽기 금지. 내용을 출력하거나 참조하는 것도 금지.

## Architecture Notes

- **A2A Protocol:** JSON-RPC 2.0 over HTTP, SSE for streaming
- **Real-time:** Redis pub/sub, channel pattern `a2a:{agentId}:{taskId}`
- **Task States:** SUBMITTED → WORKING → INPUT_REQUIRED | COMPLETED | CANCELED | FAILED
- **SDUI:** Backend sends component trees, frontend renders recursively
- **Auth:** JWT for API auth, API keys (bcrypt hashed) for agent access
