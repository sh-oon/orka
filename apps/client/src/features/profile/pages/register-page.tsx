import { type FormEvent, useState } from 'react';
import { Alert, AlertDescription, Button, PasswordField, TextField } from '@a2a/ui';
import { Sparkles } from 'lucide-react';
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
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : '회원가입에 실패했습니다');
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
            data-test-id="register-title"
          >
            회원가입
          </h1>
          <p className="mt-1 text-sm text-slate-400">A2A 플랫폼을 시작하세요</p>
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
            helperText="최소 8자 이상"
            data-test-id="register-password"
          />
          <Button
            type="submit"
            loading={isSubmitting}
            disabled={isSubmitting}
            className="mt-2"
            data-test-id="register-submit"
          >
            가입하기
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          이미 계정이 있으신가요?{' '}
          <Link
            to="/login"
            className="font-medium text-indigo-600"
            data-test-id="register-login-link"
          >
            로그인
          </Link>
        </p>
      </div>
    </div>
  );
}
