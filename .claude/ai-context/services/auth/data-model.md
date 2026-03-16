# Auth Service — Data Model

> 현재: `packages/prisma/schema.prisma` (단일 스키마)
> 목표 Phase 3: `packages/prisma-auth/`

## 아키텍처 (Phase 1 적용 완료)

```
auth/
├── domain/          # 순수 TS — JwtUserPayload, AuthenticatedRequest, OAuthProfile, AuthRepositoryPort
├── application/     # AuthService (register, login, validateOAuth, getProfile, decryptUser)
├── infrastructure/  # PrismaAuthRepository, JwtStrategy, GoogleStrategy
└── presentation/    # AuthController, Guards (Jwt/Google), Decorators (@Public), DTOs
```

- Repository Port: `AUTH_REPOSITORY` (Symbol)
- 외부 모듈은 `auth/presentation/guards/jwt-auth.guard`, `auth/domain/auth.types` 사용
- Barrel export: AuthService, AuthModule, JwtAuthGuard, Public, type들

### Plans 모듈 (Phase 1 적용 완료)

```
plans/
├── domain/          # 순수 TS — PlanRepositoryPort, UsageRepositoryPort
├── application/     # PlansService (CRUD), UsageService (사용량 추적 + Redis 캐싱)
├── infrastructure/  # PrismaPlanRepository, PrismaUsageRepository
└── presentation/    # PlansController, UsageLimitGuard, DTOs
```

- Repository Port: `PLAN_REPOSITORY`, `USAGE_REPOSITORY` (Symbol)
- UsageService는 RedisService 직접 주입 (캐싱 전략은 application 레벨)
- 외부 모듈은 `plans/presentation/guards/usage-limit.guard`, `plans/application/usage.service` 사용

## 엔티티

### User
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| email | String (unique) | 이메일 |
| emailHash | String? (unique) | 이메일 해시 (중복 방지) |
| password | String? | 비밀번호 (OAuth 사용자는 null) |
| name | String? | 이름 |
| planId | String? | FK → Plan |

**관계:** agents[], apiKeys[], tasks[], usageRecords[], oauthAccounts[], plan?

### OAuthAccount
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| provider | String | OAuth 제공자 (google) |
| providerId | String | 제공자별 사용자 ID |
| userId | String | FK → User |
| accessToken | String? | 액세스 토큰 |
| refreshToken | String? | 리프레시 토큰 |

**유니크:** [provider, providerId]

### ApiKey
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| name | String | 키 이름 |
| keyHash | String (unique) | bcrypt 해시 |
| keyPrefix | String | 키 접두사 (표시용) |
| userId | String | FK → User |
| expiresAt | DateTime? | 만료일 |
| lastUsedAt | DateTime? | 최근 사용일 |
| isActive | Boolean | 활성 상태 |

### Plan
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| name | String (unique) | 플랜 이름 |
| slug | String (unique) | URL 슬러그 |
| description | String | 설명 |
| dailyLimit | Int | 일일 제한 |
| monthlyLimit | Int | 월간 제한 |
| isDefault | Boolean | 기본 플랜 여부 |
| isActive | Boolean | 활성 상태 |
| sortOrder | Int | 정렬 순서 |

### PlanAgent
| 필드 | 타입 | 설명 |
|------|------|------|
| planId | String | FK → Plan |
| agentId | String | FK → Agent |

**유니크:** [planId, agentId]

### UsageRecord
| 필드 | 타입 | 설명 |
|------|------|------|
| id | String (cuid) | PK |
| userId | String | FK → User |
| date | DateTime (Date) | 사용 날짜 |
| count | Int | 사용 횟수 |

**유니크:** [userId, date]
