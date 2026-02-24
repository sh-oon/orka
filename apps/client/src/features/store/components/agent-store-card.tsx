import { Badge } from '@a2a/ui';
import { Link } from 'react-router-dom';
import type { AgentRecord } from '@/queries';

export function AgentStoreCard({ agent }: { agent: AgentRecord }) {
  return (
    <Link
      to={`/store/${agent.id}`}
      className="block rounded-3xl border border-slate-100 bg-white p-5 transition-shadow hover:shadow-md"
      data-test-id={`store-agent-${agent.id}`}
    >
      <div className="mb-3 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 text-lg font-bold text-white shadow-lg">
          {agent.name.slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-sm font-bold text-slate-900">{agent.name}</h3>
          <p className="text-[11px] text-slate-400">v{agent.version}</p>
        </div>
      </div>
      <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-slate-500">
        {agent.description}
      </p>
      <div className="flex flex-wrap gap-1">
        {agent.skills.slice(0, 3).map((skill) => (
          <Badge
            key={skill.id}
            variant="secondary"
          >
            {skill.name}
          </Badge>
        ))}
        {agent.skills.length > 3 && (
          <Badge variant="default">+{agent.skills.length - 3}</Badge>
        )}
      </div>
    </Link>
  );
}
