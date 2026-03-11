import { type FormEvent, useState } from 'react';
import { Alert, AlertDescription, Button, PasswordField, TextField } from '@orka/ui';
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { Sparkles } from 'lucide-react';
import { API_URL } from '@/lib/api-client';
import { registerSchema } from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth';

export const Route = createFileRoute('/_auth/register')({
  component: RegisterPage,
});

function RegisterPage() {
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
      navigate({ to: '/' });
    } catch (err) {
      setError(err instanceof Error ? err.message : '회원가입에 실패했습니다');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-full flex-col items-center justify-center bg-background px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-10 text-center">
          <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-button-primary shadow-lg">
            <Sparkles
              size={28}
              className="text-white"
            />
          </div>
          <h1
            className="text-2xl font-bold text-foreground"
            data-test-id="register-title"
          >
            회원가입
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">A2A 플랫폼을 시작하세요</p>
        </div>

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
          className="flex flex-col gap-4"
          data-test-id="register-form"
        >
          <TextField
            label="이름"
            type="text"
            placeholder="이름 (선택)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            data-test-id="register-name"
          />
          <TextField
            label="이메일"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            data-test-id="register-email"
          />
          <PasswordField
            label="비밀번호"
            placeholder="8자 이상"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
            helperText="8자 이상, 대소문자·숫자·특수문자(@$!%*?&) 포함"
            data-test-id="register-password"
          />
          <Button
            type="submit"
            disabled={isSubmitting}
            className="mt-2"
            data-test-id="register-submit"
          >
            가입하기
          </Button>
        </form>

        <div className="mt-6">
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-background px-2 text-muted-foreground">또는</span>
            </div>
          </div>

          <div className="mt-4 flex flex-col gap-3">
            <a
              href={`${API_URL}/auth/google`}
              className="flex h-11 items-center justify-center gap-2 rounded-lg border border-border bg-surface text-sm font-medium text-foreground transition-colors hover:bg-surface-hover"
              data-test-id="register-google"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              Google로 시작하기
            </a>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          이미 계정이 있으신가요?{' '}
          <Link
            to="/login"
            className="font-medium text-primary"
            data-test-id="register-login-link"
          >
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
