import { type FormEvent, useState } from 'react';
import {
  Alert,
  Text,
  AlertDescription,
  Button,
  Checkbox,
  PasswordField,
  TextField,
} from '@a2a/ui';
import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth';
import { loginSchema } from '@/schemas/auth';

const REMEMBERED_EMAIL_KEY = 'a2a_remembered_email';

export function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const savedEmail = localStorage.getItem(REMEMBERED_EMAIL_KEY) ?? '';
  const [email, setEmail] = useState(savedEmail);
  const [password, setPassword] = useState('');
  const [rememberEmail, setRememberEmail] = useState(savedEmail !== '');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setIsSubmitting(true);

    if (rememberEmail) {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, email);
    } else {
      localStorage.removeItem(REMEMBERED_EMAIL_KEY);
    }

    try {
      await login(result.data.email, result.data.password);
      navigate('/dashboard');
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
          <Alert
            variant="error"
            className="mb-6"
            data-test-id="login-error"
          >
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
          <Checkbox
            checked={rememberEmail}
            onCheckedChange={setRememberEmail}
            label="Remember email"
            size="sm"
            data-test-id="login-remember-email"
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
