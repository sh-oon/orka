## 역할별 컨텍스트 로딩 규칙

작업을 시작하기 전, 사용자의 역할에 따라 적절한 컨텍스트를 로딩한다.
역할이 명시되지 않으면 작업 대상 파일 경로로 추론한다:
- `apps/server/` → Backend
- `apps/web/`, `apps/admin/`, `apps/mobile/`, `packages/ui/` → Frontend
- `docker/`, 인프라 관련 → Infra
- 그 외 → TPM (기본)

### 역할별 로딩 전략

| 역할 | 전략 | 로딩 대상 |
|------|------|----------|
| **PO** | 선택적 지연로딩 | CLAUDE.md만. 비즈니스 소통, 비개발자 답변 용도 |
| **TPM** | 선택적 지연로딩 | CLAUDE.md + `ai-context/domain-overview.md`. 필요 시 서비스별 문서 지연로딩 |
| **Backend** | **완전 로딩** | `ai-context/domain-overview.md` + 대상 서비스의 **모든 문서** (`ai-context/services/{service}/*`) |
| **Frontend** | **완전 로딩** | `ai-context/frontend/*` (architecture, component-catalog, state-management) |
| **Infra** | 선택적 지연로딩 | `ai-context/infra/*` (aws-spec, monitoring-spec) + MCP API 인터페이스 |

### Backend 완전 로딩 상세

서버 작업 시 반드시 아래 순서로 로딩한다:

1. `ai-context/domain-overview.md` — 현재 Phase, 9개 바운디드 컨텍스트 개요
2. 대상 서비스 폴더의 모든 파일:
   - `services/{service}/data-model.md` — 엔티티 정의
   - `services/{service}/api-spec.json` — API 스펙
   - `services/{service}/event-spec.json` — 이벤트 스펙
   - `services/{service}/external-integration.md` — 외부 연동
3. 연관 서비스가 있으면 해당 서비스의 `api-spec.json`도 참조

### 서비스 디렉토리 구조

```
ai-context/
├── domain-overview.md           # 9개 바운디드 컨텍스트 전체 개요
├── services/
│   ├── auth/                    # Auth + Plans
│   ├── agent/                   # Agent CRUD
│   ├── task/                    # Task 상태 관리
│   ├── llm-gateway/             # LLM 프로바이더
│   ├── export/                  # 출력/변환 + SDUI
│   ├── a2a/                     # A2A 프로토콜
│   ├── agent-executor/          # 실행 엔진 + 핸들러
│   ├── file-upload/             # MinIO 파일 저장
│   └── redis/                   # 실시간 이벤트
├── frontend/                    # Frontend 전용
│   ├── architecture.md
│   ├── component-catalog.md
│   └── state-management.md
└── infra/                       # Infra 전용
    ├── aws-spec.md
    └── monitoring-spec.md
```

### 작업 완료 후

변경된 내용이 있으면 해당 ai-context 파일을 반드시 업데이트한다.
Phase 전환 시 `domain-overview.md`의 "현재 아키텍처 Phase"를 갱신한다.
