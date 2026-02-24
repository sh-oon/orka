import { type FormEvent, useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

export function NewTaskPage() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!prompt.trim()) return;
    // TODO: JSON-RPC 요청으로 새 태스크 생성
    navigate('/chat');
  }

  return (
    <div
      className="flex min-h-screen flex-col bg-white"
      style={{ paddingTop: 'var(--sat)' }}
    >
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3">
        <Link
          to="/"
          className="rounded-xl p-2 text-slate-600 hover:bg-slate-100"
          data-test-id="new-task-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-sm font-bold text-slate-900">새 작업 요청</h1>
      </header>

      <div className="flex flex-1 flex-col justify-center px-6">
        <h2 className="mb-2 text-center text-2xl font-bold text-slate-900">
          무엇을 도와드릴까요?
        </h2>
        <p className="mb-8 text-center text-sm text-slate-400">
          에이전트에게 요청할 작업을 입력하세요
        </p>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          data-test-id="new-task-form"
        >
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="예: 제주도 3박 4일 가족 여행 일정 짜줘"
            rows={4}
            className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 focus:border-indigo-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            data-test-id="new-task-prompt"
          />
          <button
            type="submit"
            disabled={!prompt.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white transition-colors hover:bg-indigo-700 disabled:opacity-40"
            data-test-id="new-task-submit"
          >
            <Send size={16} />
            작업 요청하기
          </button>
        </form>
      </div>
    </div>
  );
}
