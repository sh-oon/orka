import { type FormEvent, useState } from 'react';
import { Alert, Text, AlertDescription, Button, PasswordField, TextField } from '@a2a/ui';
import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth-context';

export function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      await login(email, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
        <header className="mb-8 text-center">
          <Text
            typography="title-xl-bold"
            as="h1"
          >
            Sign In
          </Text>
          <p className="mt-2 text-sm text-gray-600">Welcome back to the A2A Platform</p>
        </header>

        {error && (
          <Alert variant="error" className="mb-6" data-test-id="login-error">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-5"
          data-test-id="login-form"
        >
          <TextField
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            data-test-id="login-email"
          />
          <PasswordField
            label="Password"
            placeholder="Your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
            data-test-id="login-password"
          />
          <Button
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting}
            data-test-id="login-submit"
          >
            Sign In
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-blue-600 hover:text-blue-500"
            data-test-id="login-register-link"
          >
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
