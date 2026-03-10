# packages/tsconfig

공유 TypeScript 설정 패키지. 패키지명 `@orka/tsconfig`.

## Configs

| 파일 | 용도 | 사용처 |
|------|------|--------|
| `base.json` | 기본 설정 (strict mode) | 모든 프로젝트 |
| `nestjs.json` | NestJS 설정 | apps/server |
| `vite-react.json` | Vite + React 설정 | apps/admin, apps/client |
| `react-library.json` | React 라이브러리 설정 | packages/ui, packages/utils |
| `nextjs.json` | Next.js 설정 | (현재 미사용) |

## Usage

```json
{
  "extends": "@orka/tsconfig/base.json"
}
```

## Conventions

- `strict: true` 기본 적용
- 설정 변경 시 의존하는 모든 프로젝트에 영향 — 신중하게 수정
