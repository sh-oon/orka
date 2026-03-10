import { type FormEvent, useState } from 'react';
import { Button, PasswordField, TextField } from '@orka/ui';
import { Link, useNavigate } from 'react-router-dom';
import { registerSchema } from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth';
import { AuthFormLayout } from './auth-form-layout';

export function RegisterPage() {
  const register = useAuthStore((s) => s.register);
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const result = registerSchema.safeParse({ email, password, name: name || undefined });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }

    setIsSubmitting(true);

    try {
      await register(result.data.email, result.data.password, result.data.name);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthFormLayout
      title="Create Account"
      subtitle="Get started with the A2A Platform"
      error={error}
      errorTestId="register-error"
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:text-blue-500"
            data-test-id="register-login-link"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-5"
        data-test-id="register-form"
      >
        <TextField
          label="Name"
          type="text"
          placeholder="Your name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          data-test-id="register-name"
        />
        <TextField
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          data-test-id="register-email"
        />
        <PasswordField
          label="Password"
          placeholder="Choose a password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          helperText="Min 8 chars, uppercase, lowercase, number, special char (@$!%*?&)"
          data-test-id="register-password"
        />
        <Button
          type="submit"
          disabled={isSubmitting}
          data-test-id="register-submit"
        >
          {isSubmitting ? 'Creating...' : 'Create Account'}
        </Button>
      </form>
    </AuthFormLayout>
  );
}
