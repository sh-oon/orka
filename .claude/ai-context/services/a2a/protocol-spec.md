# A2A — Protocol Specification

## 프로토콜

JSON-RPC 2.0 over HTTP, SSE for streaming.

## 엔드포인트

### POST /a2a/:agentId
JSON-RPC 2.0 요청 처리.

**Methods:**
- `message/send` — 메시지 전송 (태스크 생성 또는 이력에 추가)
- `tasks/get` — 태스크 상태 조회
- `tasks/cancel` — 태스크 취소

### GET /a2a/:agentId/stream/:taskId
SSE 스트리밍. 태스크 업데이트를 실시간으로 수신.

**SSE 이벤트:**
- `task:status` — 상태 변경
- `task:message` — 에이전트 메시지
- `task:artifact` — 아티팩트 청크

### POST /conversations/:agentId
대화 메시지 전송 (파일 업로드 지원). SSE 응답.

## 현재 위치

`apps/server/src/a2a/` — Phase 3에서 Task Service에 통합

## 타입 패키지

`packages/a2a-types` — agent-card, json-rpc, message, task, streaming, sdui, error
`packages/a2a-client` — A2AClient SDK
