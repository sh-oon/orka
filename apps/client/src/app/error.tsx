'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center px-6 py-20 text-center"
      data-test-id="error-boundary"
    >
      <p className="text-sm text-muted-foreground">{error.message || '문제가 발생했습니다'}</p>
      <button
        type="button"
        className="mt-4 text-sm font-medium text-primary"
        onClick={reset}
      >
        다시 시도
      </button>
    </div>
  );
}
