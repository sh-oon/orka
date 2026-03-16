# Frontend State Management

## 서버 상태 — TanStack React Query

```tsx
// queries/ 디렉토리에 정의
const { data: agents } = useQuery({
  queryKey: ['agents'],
  queryFn: () => api.get('agents').json(),
});
```

- 쿼리 키 컨벤션: `[resource, ...params]`
- 뮤테이션 후 `queryClient.invalidateQueries()` 호출

## 클라이언트 상태 — Zustand

```tsx
// stores/ 디렉토리에 정의
const useSidebarStore = create((set) => ({
  isOpen: false,
  toggle: () => set((s) => ({ isOpen: !s.isOpen })),
}));
```

## SSE 스트리밍

- `/conversations/:agentId` 또는 `/a2a/:agentId/stream/:taskId`에서 SSE 수신
- 이벤트: `task:status`, `task:message`, `task:artifact`

## HTTP 클라이언트

```tsx
import ky from 'ky';

const api = ky.create({
  prefixUrl: import.meta.env.VITE_API_URL,
  credentials: 'include', // orka_session 쿠키 자동 전송
});
```
