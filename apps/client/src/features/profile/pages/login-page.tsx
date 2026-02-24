import { type FormEvent, useState } from 'react';
import { Alert, AlertDescription, Button, PasswordField, TextField } from '@a2a/ui';
import { Sparkles } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { loginSchema } from '@/schemas/auth';
import { useAuthStore } from '@/stores/auth';

export function LoginPage() {
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
    try {
      await login(result.data.email, result.data.password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : '로그인에 실패했습니다');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6">
      <div className="w-full max-w-sm">
        {/* Logo */}
        <div className="mb-10 text-center">
          <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-600 shadow-lg">
            <Sparkles
              size={28}
              className="text-white"
            />
          </div>
          <h1
            className="text-2xl font-bold text-slate-900"
            data-test-id="login-title"
          >
            A2A
          </h1>
          <p className="mt-1 text-sm text-slate-400">AI 에이전트 플랫폼에 로그인</p>
        </div>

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
          className="flex flex-col gap-4"
          data-test-id="login-form"
        >
          <TextField
            label="이메일"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
            data-test-id="login-email"
          />
          <PasswordField
            label="비밀번호"
            placeholder="비밀번호 입력"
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
            className="mt-2"
            data-test-id="login-submit"
          >
            로그인
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          계정이 없으신가요?{' '}
          <Link
            to="/register"
            className="font-medium text-indigo-600"
            data-test-id="login-register-link"
          >
            회원가입
          </Link>
        </p>
      </div>
    </div>
  );
}
