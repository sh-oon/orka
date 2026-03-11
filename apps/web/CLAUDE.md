# apps/client

React 19 + TanStack Start 사용자 앱. 패키지명 `@orka/app`. 포트 3100. WebView 전용.

## Commands

```bash
pnpm dev:client       # vite dev (port 3100)
pnpm build            # vite build
pnpm start            # node .output/server/index.mjs
```

## Structure

```
src/
├── app/                    # TanStack Router 라우트 파일 전용
│   ├── __root.tsx          # Root layout (providers, CSS, head)
│   ├── _auth.tsx           # Auth pathless layout
│   ├── _auth/
│   │   ├── login.tsx       # /login
│   │   └── register.tsx    # /register
│   ├── _main.tsx           # Main pathless layout (auth initializer)
│   └── _main/
│       ├── index.tsx       # / (Home)
│       ├── chat.tsx        # /chat
│       ├── new-task.tsx    # /new-task
│       ├── activity/
│       │   ├── index.tsx   # /activity
│       │   └── $id.tsx     # /activity/$id
│       ├── store/
│       │   ├── index.tsx   # /store
│       │   └── $id.tsx     # /store/$id
│       └── profile/
│           ├── index.tsx   # /profile
│           ├── plan.tsx    # /profile/plan
│           └── settings.tsx # /profile/settings
├── features/               # 기능별 컴포넌트
│   ├── home/               # home-composer, active-task-card, suggested-task-card, agent-squad-banner
│   ├── chat/               # chat-input, chat-message-bubble
│   ├── activity/           # task-list-item, task-detail-content
│   ├── store/              # agent-store-card, agent-detail-content
│   ├── profile/            # profile-menu-item
│   └── layout/             # desktop-sidebar
├── lib/                    # api-client (Ky), webview-bridge
├── queries/                # TanStack React Query hooks
├── schemas/                # Zod schemas
├── shared/
│   ├── ui/                 # page-layout, page-header, page-loading
│   └── error-boundary.tsx
├── stores/                 # Zustand (auth store)
├── types/                  # TypeScript types
├── router.tsx              # Router 설정
└── app.css                 # Global styles (Tailwind, tokens, safe-area)
```

## Conventions

- Functional components + hooks only
- Path alias: `@/*` → `./src/*`
- Route files: `src/app/` 디렉토리에 TanStack Router 파일 기반 라우팅
- Feature components: `src/features/` 디렉토리에 기능별 컴포넌트 배치
- State: TanStack React Query (서버) + Zustand (클라이언트)
- HTTP: Ky (credentials: include)
- Auth: HTTP-only session cookie (`orka_session`)
- 환경변수: `VITE_*` prefix (e.g. `VITE_API_URL`)
- `data-test-id` 속성 사용
- Semantic HTML + ARIA
- UI 컴포넌트: `@orka/ui` 패키지 우선 사용
- Search params: Zod schema로 `validateSearch` 정의 (type-safe)

## WebView Integration (Mobile Only)

- `src/lib/webview-bridge.ts`: 모바일 WebView 브릿지 유틸리티
- `src/lib/use-webview-bridge.ts`: WebView 브릿지 React hook (TanStack Router 사용)
- Bridge messages: SAFE_AREA_INSETS, BACK_PRESSED, NAVIGATE, AUTH_STATE
- Bottom nav는 네이티브(Expo) 탭으로 이관됨

## Dependencies

- React 19, TanStack Start/Router, Vite 6, Tailwind CSS 4 (@tailwindcss/vite)
- TanStack React Query, Zustand, Ky, Zod
- @orka/ui, @orka/utils, @orka/tokens, @orka/bridge
