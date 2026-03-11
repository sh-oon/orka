# packages/a2a-types

A2A 프로토콜 타입 정의 패키지. 패키지명 `@orka/types`.

## Commands

```bash
pnpm build            # tsup
pnpm dev              # tsup --watch
```

## Structure

```
src/
├── index.ts           # 전체 re-export
├── agent-card.ts      # Agent 정의 타입
├── json-rpc.ts        # JSON-RPC 2.0 타입
├── message.ts         # 메시지 프로토콜 타입
├── task.ts            # Task 상태 타입 (SUBMITTED → WORKING → COMPLETED 등)
├── streaming.ts       # SSE 스트리밍 타입
├── error.ts           # 에러 타입
└── sdui.ts            # SDUI 컴포넌트 트리 타입
```

## Conventions

- 타입 전용 패키지 — 런타임 코드 없음
- 모든 타입은 `src/index.ts`에서 re-export
- tsup으로 CJS + ESM 빌드
- 변경 시 의존하는 패키지(@orka/client, @orka/server 등) 영향 확인
