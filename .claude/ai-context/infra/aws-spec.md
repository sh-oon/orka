# Infra — AWS Specification

> 현재는 Docker Compose 기반 로컬 개발. Phase 3~4에서 클라우드 전환.

## 현재 인프라 (Docker Compose)

| 서비스 | 이미지 | 용도 |
|--------|--------|------|
| PostgreSQL 16 | postgres:16 | 메인 DB |
| Redis 7 | redis:7 | Pub/Sub, 캐시 |
| MinIO | minio/minio | S3 호환 파일 저장소 |

## Phase 3~4 클라우드 전환 계획

### 컴퓨팅
- Kubernetes (EKS) 또는 Docker Compose on EC2
- 서비스별 독립 컨테이너, 수평 확장

### 데이터베이스
- RDS PostgreSQL (서비스별 DB 분리)
- ElastiCache Redis

### 스토리지
- S3 (MinIO → S3 전환)

### 네트워킹
- API Gateway (또는 NestJS 경량 게이트웨이)
- 서비스 디스커버리: Kubernetes DNS

### CI/CD
- GitHub Actions + Turbo (영향 범위 빌드)
- 서비스별 독립 파이프라인

### 배포
- Kubernetes 매니페스트 또는 Helm 차트
- Rolling update (무중단 배포)
- Health check, Readiness/Liveness probe
