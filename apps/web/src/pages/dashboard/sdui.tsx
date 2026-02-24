import { useEffect, useState } from 'react';
import type { SDUIScreen } from '@a2a/types';
import { useParams } from 'react-router-dom';
import { SDUIRenderer } from '@/shared/sdui/sdui-renderer';
import { api } from '@/lib/api';

export function SDUIPage() {
  const { screenId } = useParams<{ screenId: string }>();
  const [screen, setScreen] = useState<SDUIScreen | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!screenId) return;
    setLoading(true);
    api<SDUIScreen>(`/sdui/screens/${screenId}`)
      .then(setScreen)
      .catch((e) => setError(e instanceof Error ? e.message : 'Failed to load screen'))
      .finally(() => setLoading(false));
  }, [screenId]);

  if (loading) {
    return (
      <div
        className="text-gray-500"
        data-test-id="sdui-loading"
      >
        Loading screen...
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="rounded-md bg-red-50 p-4 text-red-700"
        role="alert"
        data-test-id="sdui-error"
      >
        {error}
      </div>
    );
  }

  if (!screen) {
    return (
      <div
        className="text-gray-500"
        data-test-id="sdui-not-found"
      >
        Screen not found
      </div>
    );
  }

  return (
    <div
      className="space-y-4"
      data-test-id="sdui-screen"
    >
      <h1 className="text-2xl font-bold text-gray-900">{screen.title}</h1>
      <SDUIRenderer component={screen.root} />
    </div>
  );
}
