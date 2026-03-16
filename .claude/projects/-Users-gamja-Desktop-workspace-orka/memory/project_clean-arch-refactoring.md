---
name: Clean Architecture Refactoring Plan
description: Phase 1~2 클린 아키텍처 전환 계획 - 모듈별 3계층 분리 + 프론트엔드 공유 패키지 추출
type: project
---

## 현재 상태

- Phase 0 (모놀리식) → Phase 1~2 전환 진행 예정
- 계획 문서: `docs/architecture/msa-clean-architecture-plan.md`
- 배포 환경: 로컬 PC (Docker Compose) — MSA/MFE는 불필요
- 모놀리스 유지하면서 내부 구조만 정리

## Phase 1: 클린 아키텍처 적용 + 패키지 추출 (4~6주)

### 백엔드 — 모듈별 3계층 분리

각 모듈을 domain/ → application/ → infrastructure/ 3계층으로 재구성

**전환 순서** (의존성 적은 것부터):
1. Agents (파일럿)
2. Auth + Plans
3. Sessions
4. Tasks
5. LLM
6. A2A + Agent Executor
7. Export + Output Agent

**핵심 작업:**
- DatabaseService 직접 사용 → Repository Port로 교체
- RedisService 직접 사용 → EventPublisherPort로 교체
- Domain 계층: 순수 TS, 외부 import 없음
- Application 계층: 유스케이스, Port 인터페이스
- Infrastructure 계층: Prisma Repository, NestJS Controller

### 프론트엔드 — 공유 패키지 추출

- `packages/query-core`: API client, TanStack Query hooks
- `packages/auth-kit`: AuthProvider, useAuth
- `packages/chat-kit`: MessageList, ChatInput, SSE parser

## Phase 2: CQRS + 이벤트 기반 통신 (3~4주)

- `@nestjs/cqrs` 도입
- 모듈 간 직접 참조 → Command/Query/Event Bus
- TasksModule ↔ AgentsModule 디커플링
- PlansModule ← TaskCompletedEvent 구독

## Why

사용자가 직접 요청. 테스트/유지보수를 위해 도메인 로직을 프레임워크에서 분리.

## How to apply

- 새 대화에서 이 메모리와 `docs/architecture/msa-clean-architecture-plan.md`를 참조하여 작업 시작
- Agents 모듈부터 파일럿으로 시작
- 모듈 하나씩 순차 전환, 기존 동작 깨지지 않도록 주의
