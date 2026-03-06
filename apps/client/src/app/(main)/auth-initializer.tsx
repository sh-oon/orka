'use client';

import { useEffect } from 'react';
import { PageLoading } from '@/shared/ui/page-loading';
import { useAuthStore } from '@/stores/auth';

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const isLoading = useAuthStore((s) => s.isLoading);
  const initialize = useAuthStore((s) => s.initialize);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (isLoading) {
    return <PageLoading />;
  }

  return <>{children}</>;
}
