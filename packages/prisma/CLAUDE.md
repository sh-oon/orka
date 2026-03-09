# packages/prisma

Prisma ORM 스키마 및 생성 클라이언트. PostgreSQL 16.

## Commands

```bash
pnpm db:generate      # prisma generate
pnpm db:migrate       # prisma migrate dev
pnpm db:push          # prisma db push (프로토타이핑)
pnpm db:studio        # prisma studio
pnpm db:seed          # tsx seed.ts
```

## Structure

```
├── schema.prisma      # 메인 스키마 파일
├── seed.ts            # 시드 스크립트
├── scripts/
│   └── migrate-users.ts
└── generated/         # 자동 생성 (수정 금지)
    └── client/
```

## Conventions

- `schema.prisma` 수정 후 반드시 `pnpm db:generate` 실행
- `generated/` 디렉토리는 자동 생성 — 직접 수정 금지
- 마이그레이션: `pnpm db:migrate` (개발), `prisma migrate deploy` (프로덕션)
- 시드 데이터에 bcrypt 사용 (비밀번호 해싱)

## Security

- `.env` 파일 절대 읽지 말 것 (DB 연결 문자열 포함)
