# /deploy — 운영 배포 워크플로우

릴리즈 태그 생성 → 배포 요청서 자동 작성 → Slack 알림까지의 배포 워크플로우.

## 사용법

```
/deploy                    # 현재 브랜치 기준 배포
/deploy v1.2.0             # 특정 버전으로 배포
/deploy --dry-run          # 배포 요청서만 생성 (실제 태그/푸시 없음)
```

## 워크플로우

### Step 1. 배포 전 검증

1. 현재 브랜치 상태 확인 (`git status`, 미커밋 변경 없는지)
2. main 브랜치와 동기화 상태 확인
3. `pnpm lint` 통과 확인
4. `pnpm build` 성공 확인
5. DB 마이그레이션 스크립트 확인 (pending migrations 유무)

### Step 2. 변경 사항 분석

1. 마지막 릴리즈 태그 이후 커밋 목록 수집:
   ```bash
   git log $(git describe --tags --abbrev=0)..HEAD --oneline
   ```
2. 변경된 패키지/앱 식별 (Turbo 영향 범위)
3. Breaking changes 여부 확인
4. DB 마이그레이션 포함 여부 확인

### Step 3. 버전 결정

Semantic Versioning 기준:
- **patch**: 버그 수정, 내부 리팩토링
- **minor**: 새 기능 추가, API 하위 호환
- **major**: Breaking changes, DB 스키마 대규모 변경

### Step 4. 릴리즈 태그 생성

```bash
git tag -a v{version} -m "Release v{version}"
git push origin v{version}
```

### Step 5. 배포 요청서 작성

아래 형식으로 배포 요청서를 생성한다:

```markdown
## 배포 요청서

### 기본 정보
- **버전:** v{version}
- **배포일:** {date}
- **배포자:** {user}
- **브랜치:** {branch}

### 변경 사항
{커밋 목록 — 티켓 번호 기준 그룹핑}

### 영향 범위
- 변경된 서비스: {서비스 목록}
- DB 마이그레이션: {있음/없음}
- 환경변수 변경: {있음/없음}

### 배포 순서
1. {Phase에 따른 배포 순서}

### 롤백 계획
- {Phase에 따른 롤백 방법}

### 체크리스트
- [ ] 빌드 성공
- [ ] 린트 통과
- [ ] DB 마이그레이션 확인
- [ ] 환경변수 설정 확인
- [ ] 헬스체크 확인
```

### Step 6. Slack 알림

배포 요청서를 Slack 채널에 공유한다 (설정된 웹훅 사용).

## Phase별 배포 순서

### Phase 0~2 (모놀리식)
1. DB 마이그레이션 (있는 경우)
2. 서버 빌드 및 배포
3. 헬스체크 확인

### Phase 3~4 (MSA)
1. 공유 패키지 빌드 (`packages/`)
2. DB 마이그레이션 (서비스별)
3. 인프라 서비스 먼저 배포 (Auth → Agent → LLM Gateway)
4. 코어 서비스 배포 (Task Service)
5. Gateway 배포
6. 서비스별 헬스체크 확인

## Phase별 롤백

### 모놀리식
- 이전 Docker 이미지로 롤백
- DB 롤백: `prisma migrate resolve --rolled-back {migration}`

### MSA
- 해당 서비스만 이전 버전으로 롤백
- Saga 보상 트랜잭션 실행 (필요 시)
- 다른 서비스에 영향 없는지 확인
