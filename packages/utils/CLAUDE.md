# packages/utils

유틸리티 라이브러리. 패키지명 `@orka/utils`.

## Commands

```bash
pnpm build            # tsup src/index.ts --format cjs,esm --dts
pnpm test             # vitest run
pnpm test:watch       # vitest
```

## Structure

```
src/
├── index.ts
├── cn.ts              # clsx + tailwind-merge 유틸리티
├── cva.ts             # Class Variance Authority re-export
├── debounce.ts        # Debounce 유틸리티
└── formatDate.ts      # 날짜 포맷 유틸리티

__tests__/
├── debounce.test.ts
└── formatDate.test.ts
```

## Conventions

- 모든 앱/패키지에서 사용하는 범용 유틸리티만 포함
- tsup으로 CJS + ESM 빌드
- 새 유틸리티 추가 시 `__tests__/`에 테스트 작성
- `cn()`: className 병합 (clsx + tailwind-merge)
- `cva`: CVA re-export (@orka/ui에서 주로 사용)

## Dependencies

- class-variance-authority, clsx, tailwind-merge
