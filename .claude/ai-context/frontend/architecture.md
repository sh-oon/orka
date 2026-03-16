# Frontend Architecture

## 앱 구성

| 앱 | 스택 | 포트 | 설명 |
|----|------|------|------|
| `apps/web` | React 19, Vite 6, React Router 7 | 3100 | 사용자 SPA |
| `apps/admin` | React 19, Vite 6 | 3000 | 관리자 대시보드 |
| `apps/mobile` | React Native, Expo 54, Expo Router v6 | — | 모바일 앱 |

## 상태 관리

- **서버 상태:** TanStack React Query
- **클라이언트 상태:** Zustand
- **HTTP 클라이언트:** Ky (credentials: include)
- **인증:** HTTP-only 세션 쿠키 (`orka_session`)

## 디렉토리 구조

```
apps/{app}/src/
├── pages/ (또는 features/)
├── hooks/
├── layouts/
├── lib/
├── queries/
├── schemas/
├── shared/
└── stores/
```

## UI 컴포넌트 (@orka/ui)

- 45+ 컴포넌트 (Button, Input, Dialog, Table, Toast 등)
- Tailwind CSS 4, dark mode (`dark:` prefix)
- CVA (Class Variance Authority)로 variant 관리
- cn() 유틸리티로 클래스 병합
- Storybook v10, Vitest 테스트

## SDUI 렌더링

- 백엔드가 `@orka/sdui-types` 기반 컴포넌트 트리를 전송
- 프론트엔드가 blocks + actions 구조를 재귀적으로 렌더링

## 디자인 토큰 (@orka/tokens)

- CSS custom properties: tokens.css, semantic.css, typography.css

## 코딩 규칙

- Functional components only, hooks for state/effects
- Path alias: `@/*` → `./src/*`
- `data-test-id` 속성 필수
- Semantic HTML + ARIA 속성
- kebab-case 파일 이름
