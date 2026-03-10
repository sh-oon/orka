# apps/mobile

React Native 모바일 앱. Expo 55 + Expo Router v55.

## Commands

```bash
pnpm dev:mobile            # expo start
pnpm dev:mobile:ios        # expo start --ios
pnpm dev:mobile:android    # expo start --android
```

## Structure

```
app/                       # Expo Router 파일 기반 라우팅
├── (tabs)/_layout.tsx     # Bottom tab navigator
├── (tabs)/index.tsx
├── (tabs)/explore.tsx
├── _layout.tsx            # Root stack
├── index.tsx
└── modal.tsx

src/
├── components/
│   └── web-app-view.tsx   # WebView 컴포넌트 (client 앱 로드)
└── constants/
    ├── bridge-types.ts    # WebView 브릿지 메시지 타입
    └── config.ts

components/                # 기본 컴포넌트 (themed-text, themed-view 등)
hooks/                     # use-color-scheme, use-theme-color
constants/theme.ts
```

## Conventions

- Expo Router v55 파일 기반 라우팅
- WebView로 `@orka/app` (client) 앱을 임베딩
- 브릿지 메시지로 네이티브 ↔ 웹 통신
- React Navigation bottom-tabs 사용

## Key Patterns

- WebView 브릿지: `postMessage` / `onMessage`로 인증 상태 동기화
- 브릿지 타입: `src/constants/bridge-types.ts`에 정의
- 설정: `app.json` (Expo config), `metro.config.js`

## Dependencies

- Expo 55, Expo Router v55
- React Native 0.83.2, React 19.2.0
- react-native-webview
- React Navigation (bottom-tabs)
- Expo Constants, Haptics, Font, Linking
