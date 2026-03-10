# apps/client

React 19 + Next.js 15 사용자 앱. 패키지명 `@orka/app`. 포트 3100. WebView 전용.

## Commands

```bash
pnpm dev:client       # next dev --port 3100 --hostname 0.0.0.0
pnpm build            # next build
pnpm start            # next start --port 3100
```

## Structure

```
src/
├── app/                    # Next.js App Router (src/ 내부)
│   ├── layout.tsx          # Root layout (providers, CSS, metadata)
│   ├── providers.tsx       # QueryClient, ToastProvider
│   ├── webview-bridge-provider.tsx
│   ├── loading.tsx         # Global loading
│   ├── error.tsx           # Global error boundary
│   ├── (auth)/
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   └── (main)/
│       ├── layout.tsx      # Auth initializer
│       ├── page.tsx        # Home (SSR: agents prefetch)
│       ├── home-client.tsx # Home client component
│       ├── _components/    # Home 전용 (active-task-card, agent-squad-banner, home-composer, suggested-task-card)
│       ├── activity/
│       │   ├── page.tsx
│       │   ├── [id]/page.tsx
│       │   └── _components/  # task-list-item
│       ├── chat/
│       │   ├── page.tsx
│       │   └── _components/  # chat-input, chat-message-bubble
│       ├── new-task/page.tsx
│       ├── store/
│       │   ├── page.tsx
│       │   ├── [id]/page.tsx
│       │   └── _components/  # agent-store-card
│       └── profile/
│           ├── page.tsx
│           ├── plan/page.tsx
│           ├── settings/page.tsx
│           └── _components/  # profile-menu-item
├── middleware.ts           # Auth cookie check → redirect
├── lib/                    # api-client (Ky), server-api, webview-bridge
├── queries/                # TanStack React Query hooks
├── schemas/                # Zod schemas
├── shared/
│   ├── ui/                 # page-layout, page-loading
│   └── error-boundary.tsx
├── stores/                 # Zustand (auth store)
└── app.css                 # Global styles (Tailwind, tokens, safe-area)
```

## Conventions

- Functional components + hooks only
- Path alias: `@/*` → `./src/*`
- Route-colocated components: 각 라우트의 `_components/` 디렉토리에 전용 컴포넌트 배치
- State: TanStack React Query (서버) + Zustand (클라이언트)
- HTTP: Ky (client-side), fetch with cookie forwarding (server-side)
- Auth: HTTP-only session cookie (`orka_session`), middleware redirect
- `data-test-id` 속성 사용
- Semantic HTML + ARIA
- UI 컴포넌트: `@orka/ui` 패키지 우선 사용
- Image: `next/image`의 `Image` 컴포넌트 사용
- SSR: Server components에서 데이터 prefetch, client components에 전달

## WebView Integration (Mobile Only)

- `src/lib/webview-bridge.ts`: 모바일 WebView 브릿지 유틸리티
- `src/lib/use-webview-bridge.ts`: WebView 브릿지 React hook (Next.js router 사용)
- Bridge messages: SAFE_AREA_INSETS, BACK_PRESSED, NAVIGATE, AUTH_STATE
- Bottom nav는 네이티브(Expo) 탭으로 이관됨

## Dependencies

- React 19, Next.js 15, Tailwind CSS 4 (PostCSS)
- TanStack React Query, Zustand, Ky
- @orka/ui, @orka/utils, @orka/tokens
