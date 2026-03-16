# /develop — 개발 워크플로우

Jira 티켓 기반 개발 워크플로우. 티켓을 읽고 → 분석하고 → 개발하고 → 테스트하고 → PR을 생성한다.

## 사용법

```
/develop TICKET-123
/develop TICKET-123 --skip-test
```

## 워크플로우

### Step 1. 컨텍스트 로드

1. `.claude/ai-context/domain-overview.md`를 읽어 현재 Phase와 도메인 구조를 파악한다.
2. 작업 대상에 따라 필요한 ai-context 파일을 추가로 읽는다:
   - DB 관련 → `data-model.md`
   - API 관련 → `api-spec.json`
   - 이벤트 관련 → `redis-event-spec.json`
   - 외부 연동 관련 → `external-integration.md`

### Step 2. 티켓 분석

1. Jira 티켓 번호를 받아 내용을 분석한다.
2. 영향받는 모듈과 바운디드 컨텍스트를 식별한다.
3. 현재 Phase에 맞는 아키텍처 규칙을 확인한다.

### Step 3. 구현 계획 수립

변경 범위를 파악하고 구현 계획을 사용자에게 제시한다:

- 변경/생성할 파일 목록
- 영향받는 레이어 (Domain / Application / Infrastructure)
- 의존성 변경 여부
- API 스펙 변경 여부

### Step 4. 개발

현재 Phase에 따른 아키텍처 규칙을 준수하여 개발한다.

#### Phase 0 (모놀리식)
- `apps/server/src/{module}/` 에서 직접 개발

#### Phase 1 (클린 아키텍처)
- 레이어 구조 준수:
  ```
  {feature}/
  ├── domain/           # 순수 TS, 외부 import 금지
  │   ├── entities/
  │   ├── value-objects/
  │   ├── repositories/  # 인터페이스만
  │   ├── services/
  │   ├── events/
  │   └── errors/
  ├── application/
  │   ├── use-cases/
  │   ├── ports/in/      # Driving Port
  │   ├── ports/out/     # Driven Port
  │   ├── commands/
  │   ├── queries/
  │   └── results/
  ├── infrastructure/
  │   ├── persistence/   # Prisma Repository 구현
  │   ├── messaging/
  │   ├── external/
  │   └── http/          # NestJS 컨트롤러
  └── {feature}.module.ts
  ```
- 의존성 규칙: `Infrastructure → Application → Domain` (역방향 금지)
- `DatabaseService` 직접 사용 금지 → Port/Adapter 패턴

#### Phase 2 (CQRS)
- `@nestjs/cqrs` Command/Query/Event Bus 사용
- 모듈 간 직접 서비스 주입 금지

#### Phase 3 (MSA)
- 서비스별 독립 앱 (`apps/{service}/`)
- gRPC proto → `packages/contracts/src/proto/`
- DB 스키마 분리 (`packages/prisma-{service}/`)

### Step 5. 테스트

- 도메인 엔티티 단위 테스트 (Phase 1+)
- 유스케이스 단위 테스트 (Port 모킹)
- 컨트롤러 통합 테스트
- `pnpm lint` 통과 확인

### Step 6. ai-context 업데이트

작업 완료 후 변경된 내용에 해당하는 ai-context 파일을 업데이트한다:

- [ ] `domain-overview.md` — 도메인 정책 변경 시
- [ ] `data-model.md` — 엔티티/스키마 변경 시
- [ ] `api-spec.json` — API 엔드포인트 변경 시
- [ ] `redis-event-spec.json` — 이벤트 추가/변경 시
- [ ] `external-integration.md` — 외부 연동 변경 시

### Step 7. PR 생성

1. 변경 사항을 커밋한다 (논리적 단위로 분리).
2. PR을 생성한다:
   - 제목: `[TICKET-123] 변경 요약`
   - 본문: 변경 내용, 영향 범위, 테스트 계획
   - 관련 Jira 티켓 링크
