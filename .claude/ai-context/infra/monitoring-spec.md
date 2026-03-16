# Infra — Monitoring Specification

> Phase 4에서 본격 도입. 현재는 기본 로깅만.

## 관측 가능성 (Phase 4)

### 분산 트레이싱
- OpenTelemetry SDK
- Jaeger 또는 Tempo
- 서비스 간 요청 추적

### 로깅
- Pino (구조화 JSON 로그)
- Loki (중앙 로그 수집)

### 메트릭/대시보드
- Grafana + Prometheus
- 서비스별 요청량, 지연시간, 에러율
- Redis Streams 메트릭

## 회복성 (Phase 4)

### Circuit Breaker
- LLM Gateway 호출 실패 시 폴백

### Retry + Backoff
- gRPC 클라이언트 재시도 정책

### Timeout
- 서비스 간 호출 타임아웃

### Dead Letter Queue
- 처리 실패 이벤트 보관

## Datadog MCP API (선택적)

- APM 트레이싱 연동
- 대시보드 자동 구성
- 알림 룰 관리
