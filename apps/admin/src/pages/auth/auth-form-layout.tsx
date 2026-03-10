import type { ReactNode } from 'react';
import { Alert, AlertDescription, Text } from '@orka/ui';

interface AuthFormLayoutProps {
  title: string;
  subtitle: string;
  error: string | null;
  errorTestId: string;
  children: ReactNode;
  footer: ReactNode;
}

export function AuthFormLayout({
  title,
  subtitle,
  error,
  errorTestId,
  children,
  footer,
}: AuthFormLayoutProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
        <header className="mb-8 text-center">
          <Text
            typography="title-xl-bold"
            as="h1"
          >
            {title}
          </Text>
          <p className="mt-2 text-sm text-gray-600">{subtitle}</p>
        </header>

        {error && (
          <Alert
            variant="error"
            className="mb-6"
            data-test-id={errorTestId}
          >
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {children}

        <p className="mt-6 text-center text-sm text-gray-600">{footer}</p>
      </div>
    </div>
  );
}
