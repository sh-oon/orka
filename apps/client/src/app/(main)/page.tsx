'use client';

import { Suspense } from 'react';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';
import { HomePageClient } from './home-client';

export default function HomeRoute() {
  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <HomePageClient />
      </Suspense>
    </ErrorBoundary>
  );
}
