# Agent Executor — Handler Specification

## 실행 트리거 (Phase 2 — 이벤트 기반)

```
TaskCommandService.create() / transition(INPUT_REQUIRED → WORKING)
  → EventBus.publish(TaskCreatedEvent / TaskResumedEvent)
    → ExecuteOnTaskEventHandler (agent-executor/application/handlers/)
      → AgentExecutorService.executeAsync() [비동기, setImmediate]
        → HandlerRegistry.getHandler(agent)
        → Handler.handle(task, messages)
        → LLM 호출
        → OutputAgentService.process(result)
        → TaskCommandService.transition(COMPLETED/FAILED)
        → Redis pub/sub → SSE
```

### 이벤트 기반 디커플링

- **Before (Phase 1):** A2AService, ConversationController가 AgentExecutorService를 직접 주입하여 `executeAsync()` 호출
- **After (Phase 2):** TaskCreatedEvent/TaskResumedEvent → ExecuteOnTaskEventHandler가 자동 트리거. A2A/Conversation은 AgentExecutorService 의존 없음
- **타이밍 안전성:** `executeAsync()` 내부의 `setImmediate`가 현재 이벤트 루프 tick 이후 실행 → SSE 구독이 먼저 완료됨

### 구독 이벤트

| 이벤트 | 핸들러 | 동작 |
|--------|--------|------|
| TaskCreatedEvent | ExecuteOnTaskEventHandler | 새 태스크 자동 실행 시작 |
| TaskResumedEvent | ExecuteOnTaskEventHandler | INPUT_REQUIRED→WORKING 실행 재개 |

## 빌트인 핸들러

- general-chat — 범용 대화
- orchestrator — 멀티 에이전트 오케스트레이션
- web-search — 웹 검색 (Tavily)
- 기타 10+ 핸들러

## 핵심 정책

- 비동기 실행: `setImmediate`로 논블로킹
- 핸들러 선택: Agent의 설정에 따라 레지스트리에서 조회
- systemPrompt가 설정되면 핸들러 기본 프롬프트를 오버라이드

## 현재 위치

`apps/server/src/agent-executor/`, `apps/server/src/agent-handlers/`
Phase 3에서 Task Service에 통합
