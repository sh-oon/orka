# Orka

A2A(Agent-to-Agent) 프로토콜 기반 AI 에이전트 SaaS 플랫폼.

사용자가 자연어로 요청하면 오케스트레이터 에이전트가 적절한 전문 에이전트를 선택하고, 에이전트 간 협업을 통해 작업을 수행합니다.

## Architecture

```
┌─────────────┐    ┌─────────────┐    ┌──────────────────────────────────┐
│  Mobile App │    │  Client App │    │         Admin Dashboard          │
│  (Expo RN)  │◄──►│  (WebView)  │    │         (React SPA)             │
└─────────────┘    └──────┬──────┘    └───────────────┬──────────────────┘
                          │                           │
                          │  HTTP / SSE               │  HTTP
                          ▼                           ▼
                   ┌──────────────────────────────────────────┐
                   │              API Server (NestJS)          │
                   │                                          │
                   │  ┌────────────┐  ┌─────────────────────┐ │
                   │  │ Auth (JWT) │  │  A2A Protocol        │ │
                   │  │ + OAuth    │  │  (JSON-RPC 2.0)      │ │
                   │  └────────────┘  └─────────┬───────────┘ │
                   │                            │             │
                   │  ┌─────────────────────────▼───────────┐ │
                   │  │        Agent Executor                │ │
                   │  │  ┌───────┐ ┌───────┐ ┌───────────┐  │ │
                   │  │  │OpenAI │ │Claude │ │  Gemini   │  │ │
                   │  │  └───────┘ └───────┘ └───────────┘  │ │
                   │  └─────────────────────────────────────┘ │
                   └──────┬──────────────┬──────────────┬─────┘
                          │              │              │
                   ┌──────▼──────┐ ┌─────▼─────┐ ┌─────▼─────┐
                   │ PostgreSQL  │ │   Redis   │ │   MinIO   │
                   │   (Data)    │ │  (Pub/Sub)│ │  (Files)  │
                   └─────────────┘ └───────────┘ └───────────┘
```

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | NestJS 10, Prisma ORM, PostgreSQL 16, Redis 7, JWT + Passport |
| **Client** | React 19, Vite 6, TanStack Router, Tailwind CSS 4, Zustand |
| **Admin** | React 19, Vite 6, React Router 7, Tailwind CSS 4 |
| **Mobile** | React Native (Expo 54), Expo Router v6 |
| **UI** | @orka/ui (45+ components), Storybook, CVA |
| **LLM** | OpenAI, Anthropic, Google Generative AI, Tavily |
| **Infra** | Docker Compose, pnpm 10, Turborepo, Biome 2.x |

## Monorepo Structure

```
orka/
├── apps/
│   ├── server/          # NestJS API 서버 (port 4000)
│   ├── client/          # 사용자 앱 - WebView 전용 (port 3100)
│   ├── admin/           # 관리자 대시보드 (port 3000)
│   └── mobile/          # React Native Expo 앱
├── packages/
│   ├── prisma/          # Prisma schema & generated client
│   ├── a2a-types/       # A2A 프로토콜 타입 정의
│   ├── a2a-client/      # A2A 클라이언트 SDK
│   ├── sdui-types/      # Server-Driven UI 타입
│   ├── ui/              # React 컴포넌트 라이브러리 (45+)
│   ├── utils/           # 유틸리티 (cn, cva, debounce, formatDate)
│   ├── tokens/          # CSS 디자인 토큰
│   └── tsconfig/        # 공유 TypeScript 설정
├── docker/              # Docker Compose 설정
└── scripts/             # 배포 스크립트
```

## Getting Started

### Prerequisites

- Node.js >= 20
- pnpm 10.28.2
- Docker & Docker Compose

### Setup

```bash
# 1. 의존성 설치
pnpm install

# 2. 인프라 실행 (PostgreSQL, Redis, MinIO)
pnpm dev:db

# 3. 환경변수 설정
#    apps/server/.env 파일을 생성하고 필요한 값을 설정하세요.
#    (DATABASE_URL, REDIS_URL, JWT_SECRET, LLM API keys 등)

# 4. 개발 서버 실행
pnpm dev          # 전체 (server + client + admin)
pnpm dev:app      # server + client만
pnpm dev:server   # server만
pnpm dev:client   # client만
pnpm dev:admin    # admin만
```

### Mobile

```bash
pnpm dev:mobile          # Expo 개발 서버
pnpm dev:mobile:ios      # iOS 시뮬레이터
pnpm dev:mobile:android  # Android 에뮬레이터
```

## Commands

| Command | Description |
|---|---|
| `pnpm dev` | 전체 앱 개발 서버 실행 (mobile 제외) |
| `pnpm build` | 전체 패키지 빌드 |
| `pnpm lint` | Biome 린트 검사 |
| `pnpm lint:fix` | Biome 린트 자동 수정 |
| `pnpm format` | Biome 코드 포맷팅 |
| `pnpm dev:db` | Docker 인프라 + Prisma 설정 |
| `pnpm dev:storybook` | Storybook 실행 (Docker) |
| `pnpm db:generate` | Prisma 클라이언트 생성 |
| `pnpm db:migrate` | Prisma 마이그레이션 실행 |
| `pnpm db:push` | Prisma 스키마 동기화 (프로토타이핑) |
| `pnpm db:studio` | Prisma Studio 실행 |
| `pnpm prod` | 프로덕션 배포 |

## Core Concepts

### A2A Protocol

[Google A2A 프로토콜](https://google.github.io/A2A/) 기반 에이전트 간 통신 규격을 구현합니다.

- **JSON-RPC 2.0** over HTTP로 에이전트에 요청
- **SSE(Server-Sent Events)** 로 실시간 응답 스트리밍
- **Task 기반 워크플로우**: `SUBMITTED → WORKING → COMPLETED | FAILED | CANCELED`
- **Agent Card**: 에이전트의 능력(skills)과 메타데이터를 표준화된 형식으로 노출

### Server-Driven UI (SDUI)

백엔드에서 UI 컴포넌트 트리를 정의하고, 프론트엔드가 이를 재귀적으로 렌더링합니다.
에이전트 응답에 따라 동적인 UI를 서버 배포 없이 제공할 수 있습니다.

### Multi-Provider LLM

단일 인터페이스로 여러 LLM 프로바이더를 지원합니다.
에이전트별로 다른 모델을 설정할 수 있으며, Agent Executor가 호출을 관리합니다.

- OpenAI (GPT-4o, GPT-4.1 등)
- Anthropic (Claude 4 등)
- Google (Gemini 2.5 등)

### Real-time Communication

Redis Pub/Sub를 통해 에이전트 실행 상태를 실시간으로 클라이언트에 전달합니다.

```
Channel: orka:{agentId}:{taskId}
Events: task:init, task:message, task:status, done
```

## Project Packages

| Package | Description |
|---|---|
| `@orka/types` | A2A 프로토콜 타입 (Agent Card, JSON-RPC, Message, Task 등) |
| `@orka/client` | A2A 프로토콜 클라이언트 SDK |
| `@orka/sdui-types` | SDUI 컴포넌트 트리 타입 (blocks, actions, schema) |
| `@orka/ui` | React UI 컴포넌트 라이브러리 (45+ components) |
| `@orka/utils` | 유틸리티 함수 (cn, cva, debounce, formatDate) |
| `@orka/tokens` | CSS 디자인 토큰 (color, typography, spacing) |
| `@orka/prisma` | Prisma 스키마 및 생성된 클라이언트 |
| `@orka/tsconfig` | 공유 TypeScript 설정 |
| `@orka/bridge` | 모바일 WebView 브릿지 유틸리티 |

## License

Private
