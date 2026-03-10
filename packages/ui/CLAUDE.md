# packages/ui

React UI 컴포넌트 라이브러리. 45+ 컴포넌트. 패키지명 `@orka/ui`.

## Commands

```bash
pnpm build            # tsup
pnpm storybook        # storybook dev -p 6006
pnpm build-storybook  # storybook build
pnpm test             # vitest --run
pnpm test:watch       # vitest
```

## Structure

```
src/
├── [component]/       # 컴포넌트별 디렉토리
│   ├── [name].tsx
│   ├── [name].variants.ts    # CVA variants (선택)
│   ├── [name].stories.tsx    # Storybook 스토리 (선택)
│   └── index.ts              # re-export
├── hooks/             # use-controllable-input, use-merged-ref
├── design-tokens/     # Storybook 토큰 쇼케이스
├── docs/              # Storybook MDX 문서
├── markdown-renderer/ # 마크다운 렌더링 컴포넌트
└── index.ts           # 전체 re-export
```

## Components (45+)

Accordion, Alert, AutoComplete, Badge, BottomSheet, Breadcrumb, Button, Checkbox, Chip,
DatePicker, Dialog, Divider, DropdownMenu, EmptyState, Flex, Grid, Icon, Input,
MarkdownRenderer, Pagination, PasswordField, Progress, Radio, Select, Skeleton, Space,
Spinner, Switch, Tabs, Tag, Text, TextField, Textarea, Toast, Tooltip, TopLayout 등

## Conventions

- 컴포넌트별 디렉토리 구조 (kebab-case)
- CVA (Class Variance Authority) + `@orka/utils`의 cn()으로 variant 관리
- Tailwind CSS 4, dark mode (`dark:` prefix)
- TSConfig: `@orka/tsconfig/react-library.json` 확장
- 디자인 토큰: `@orka/tokens` CSS custom properties 사용

## Storybook

- Storybook v10 (`.storybook/` 디렉토리)
- 새 variant/prop 추가 시 개별 스토리를 만들지 않음
- `meta.argTypes`에 control 추가하여 Default 스토리에서 controls 패널로 전환
- `pnpm dev:storybook`으로 Docker에서 실행

## Testing

- Vitest로 컴포넌트 테스트

## Dependencies

- React 19.1.0, Tailwind CSS 4
- class-variance-authority, lucide-react
- gsap, overlay-kit, sonner
- react-markdown, rehype-highlight, remark-gfm, katex
