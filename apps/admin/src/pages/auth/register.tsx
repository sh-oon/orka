import { type FormEvent, useState } from 'react';
import { Alert, AlertDescription, Button, PasswordField, TextField } from '@a2a/ui';
import { Link, useNavigate } from 'react-router-dom';
import { registerSchema } from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth';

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
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
        <header className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900">Create Account</h1>
          <p className="mt-2 text-sm text-gray-600">Get started with the A2A Platform</p>
        </header>

        {error && (
          <Alert
            variant="error"
            className="mb-6"
            data-test-id="register-error"
          >
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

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
            loading={isSubmitting}
            disabled={isSubmitting}
            data-test-id="register-submit"
          >
            Create Account
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:text-blue-500"
            data-test-id="register-login-link"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
