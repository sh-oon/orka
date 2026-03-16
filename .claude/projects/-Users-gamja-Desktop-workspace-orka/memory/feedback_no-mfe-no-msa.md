---
name: No MFE/MSA for local deployment
description: 로컬 PC 배포 환경에서는 MSA, MFE 불필요 - 모듈러 모놀리스 + 공유 패키지로 충분
type: feedback
---

로컬 PC에서만 배포하고 추후에도 그럴 예정이므로 MSA/MFE는 오버엔지니어링.

**Why:** CDN, 독립 배포, 팀 분리 등 MSA/MFE의 이점이 로컬 환경에서는 의미 없음.

**How to apply:** 아키텍처 관련 제안 시 배포 환경을 먼저 확인. 모듈러 모놀리스 + packages/ 공유로 충분한 경우 MSA/MFE를 제안하지 말 것.
