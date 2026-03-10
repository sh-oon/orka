# apps/admin

React 19 관리자 대시보드 SPA. 포트 3000.

## Commands

```bash
pnpm dev:admin        # vite --host
pnpm build            # tsc -b && vite build
```

## Structure

```
src/
├── pages/
│   ├── auth/          # login, register
│   └── dashboard/     # agents, tasks, plans, settings, users, chat, sdui
├── queries/           # TanStack React Query hooks (use-agents, use-tasks, use-plans 등)
├── schemas/           # Zod validation schemas
├── shared/
│   ├── chat/          # message-list, chat-input, artifact-renderer
│   ├── sdui/          # sdui-renderer
│   ├── ui/            # card, table, labeled-input 등 로컬 UI
│   └── lib/           # api-client (Ky)
├── stores/            # Zustand (auth store)
├── layouts/           # dashboard-layout
├── app.tsx
└── main.tsx
```

## Conventions

- Functional components + hooks only
- Path alias: `@/*` → `./src/*`
- State: TanStack React Query (서버) + Zustand (클라이언트)
- HTTP: Ky (credentials: include)
- Auth: HTTP-only session cookie (`orka_session`)
- `data-test-id` 속성 사용
- Semantic HTML + ARIA
- TSConfig: `@orka/tsconfig/vite-react.json` 확장
- UI 컴포넌트: `@orka/ui` 패키지 우선 사용, 없을 때만 `shared/ui/`에 로컬 생성

## Dependencies

- React 19, React Router 7, Vite 6
- TanStack React Query, Zustand, Ky
- Tailwind CSS 4, @orka/ui, @orka/utils
- react-markdown, highlight.js, katex
