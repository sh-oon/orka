import { useCallback } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useAuthStore } from '@/stores/auth';

/**
 * 비용이 발생하는 액션 실행 전 인증 여부를 확인하는 훅.
 * 비로그인 시 로그인 페이지로 리다이렉트하고 false를 반환한다.
 */
export function useRequireAuth() {
  const user = useAuthStore((s) => s.user);
  const navigate = useNavigate();

  const requireAuth = useCallback(
    (redirectPath?: string): boolean => {
      if (user) return true;
      const redirect = redirectPath ?? window.location.pathname + window.location.search;
      navigate({ to: '/login', search: { redirect } });
      return false;
    },
    [user, navigate]
  );

  return { isAuthenticated: !!user, requireAuth };
}
