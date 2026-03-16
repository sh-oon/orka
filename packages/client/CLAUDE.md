# packages/a2a-client

A2A 프로토콜 클라이언트 SDK. 패키지명 `@orka/client`.

## Commands

```bash
pnpm build            # tsup
pnpm dev              # tsup --watch
```

## Structure

```
src/
├── index.ts
└── client.ts          # A2AClient 클래스 (JSON-RPC 2.0 구현)
```

## Conventions

- `A2AClient` 클래스가 핵심 — JSON-RPC over HTTP/SSE 통신
- `@orka/types` 패키지에 의존
- tsup으로 CJS + ESM 빌드
