import { type FormEvent, useState } from 'react';
import { Button, Checkbox, PasswordField, TextField } from '@orka/ui';
import { Link, useNavigate } from 'react-router-dom';
import { loginSchema } from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth';
import { AuthFormLayout } from './auth-form-layout';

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
    <AuthFormLayout
      title="Sign In"
      subtitle="Welcome back to the A2A Platform"
      error={error}
      errorTestId="login-error"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-blue-600 hover:text-blue-500"
            data-test-id="login-register-link"
          >
            Create one
          </Link>
        </>
      }
    >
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
          disabled={isSubmitting}
          data-test-id="login-submit"
        >
          {isSubmitting ? 'Signing in...' : 'Sign In'}
        </Button>
      </form>
    </AuthFormLayout>
  );
}
