# LLM Gateway — External Integration

> Stateless 서비스. DB 없음, 로그만 저장.

## 프로바이더

### OpenAI
- **SDK:** `openai` npm
- **모드:** chat, stream, json
- **인증:** API Key (환경변수)

### Anthropic (Claude)
- **SDK:** `@anthropic-ai/sdk`
- **모드:** chat, stream
- **인증:** API Key (환경변수)

### Google Generative AI (Gemini)
- **SDK:** `@google/generative-ai`
- **모드:** chat, stream
- **인증:** API Key (환경변수)

### vLLM
- **인터페이스:** OpenAI 호환 API
- **인증:** 내부 네트워크

### Tavily (웹 검색)
- **SDK:** HTTP API
- **용도:** web-search 핸들러 전용
- **인증:** API Key (환경변수)

## 현재 위치

`apps/server/src/llm/` — 프로바이더 팩토리 패턴으로 추상화

## Phase 3 gRPC 인터페이스

```
Chat(request) → ChatResponse
ChatStream(request) → stream ChatChunk
ChatJson(request) → JsonResponse
```
