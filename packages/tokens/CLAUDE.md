# packages/tokens

CSS 디자인 토큰 패키지. 패키지명 `@orka/tokens`.

## Structure

```
src/
├── tokens.css         # 기본 토큰 (색상, 간격, 라운딩 등)
├── semantic.css       # 시맨틱 토큰 (foreground, background, border 등)
└── typography.css     # 타이포그래피 변수 (font-size, font-weight, line-height)
```

## Usage

```css
@import '@orka/tokens/tokens.css';
@import '@orka/tokens/semantic.css';
@import '@orka/tokens/typography.css';
```

## Conventions

- CSS 전용 패키지 — JS/TS 코드 없음
- CSS custom properties (`--color-primary`, `--font-size-sm` 등)로 토큰 정의
- 앱의 글로벌 CSS에서 import하여 사용
- 토큰 변경 시 @orka/ui 및 모든 앱에 영향
