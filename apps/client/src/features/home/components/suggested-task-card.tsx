import { useNavigate } from 'react-router-dom';

export interface SuggestedTask {
  title: string;
  icon: string;
  description: string;
  prompt: string;
}

export function SuggestedTaskCard({ task }: { task: SuggestedTask }) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate(`/chat?q=${encodeURIComponent(task.prompt)}`)}
      className="group flex min-w-[140px] cursor-pointer flex-col items-center rounded-3xl border border-slate-100 bg-white p-4 text-center transition-all hover:border-indigo-200 hover:bg-indigo-50/30"
      data-test-id={`suggested-task-${task.title}`}
    >
      <span className="mb-3 text-3xl transition-transform group-hover:scale-110">{task.icon}</span>
      <p className="mb-1 text-xs font-bold text-slate-900">{task.title}</p>
      <p className="text-[10px] text-slate-400">{task.description}</p>
    </button>
  );
}
