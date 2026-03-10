# packages/sdui-types

Server-Driven UI 타입 정의 패키지. 패키지명 `@orka/sdui-types`.

## Commands

```bash
pnpm build            # tsup src/index.ts --format cjs,esm --dts
pnpm type-check       # tsc --noEmit
```

## Structure

```
src/
├── index.ts
├── blocks.ts          # SDUI 블록 타입 (Button, Card, Form 등)
├── actions.ts         # SDUI 액션 타입
├── schema.ts          # 스키마 검증 타입
└── version.ts         # SDUI 버전 타입
```

## Conventions

- 타입 전용 패키지 — 런타임 코드 없음
- 백엔드(sdui.service)에서 컴포넌트 트리 생성, 프론트엔드(sdui-renderer)에서 재귀 렌더링
- 변경 시 서버(sdui/)와 프론트엔드(shared/sdui/) 양쪽 영향 확인
