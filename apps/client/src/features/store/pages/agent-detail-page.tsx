import { Badge } from '@a2a/ui';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useAgent } from '@/queries';

export function AgentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: agent } = useAgent(id!);

  return (
    <div
      className="min-h-screen bg-white"
      style={{ paddingTop: 'var(--sat)' }}
    >
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3">
        <Link
          to="/store"
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
          data-test-id="agent-detail-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-sm font-bold text-foreground">에이전트 상세</h1>
      </header>

      {/* Agent hero */}
      <div className="px-6 pb-6">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-gradient-start to-gradient-end text-2xl font-bold text-white shadow-xl">
            {agent.name.slice(0, 1)}
          </div>
          <div>
            <h2
              className="text-xl font-bold text-foreground"
              data-test-id="agent-detail-name"
            >
              {agent.name}
            </h2>
            <p className="text-sm text-muted-foreground">v{agent.version}</p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{agent.description}</p>
      </div>

      {/* Capabilities */}
      <section className="border-t border-border px-6 py-5">
        <h3 className="mb-3 text-sm font-bold text-foreground">기능</h3>
        <div className="flex flex-wrap gap-2">
          {agent.capabilities.streaming && (
            <Badge variant="secondary">
              <CheckCircle2
                size={12}
                className="mr-1"
              />
              스트리밍
            </Badge>
          )}
          {agent.capabilities.pushNotifications && (
            <Badge variant="secondary">
              <CheckCircle2
                size={12}
                className="mr-1"
              />
              푸시 알림
            </Badge>
          )}
          {agent.capabilities.stateTransitionHistory && (
            <Badge variant="secondary">
              <CheckCircle2
                size={12}
                className="mr-1"
              />
              상태 히스토리
            </Badge>
          )}
        </div>
      </section>

      {/* Skills */}
      <section className="border-t border-border px-6 py-5">
        <h3 className="mb-3 text-sm font-bold text-foreground">스킬 ({agent.skills.length})</h3>
        {agent.skills.length === 0 ? (
          <p className="text-xs text-muted-foreground">등록된 스킬이 없습니다</p>
        ) : (
          <ul
            className="space-y-3"
            data-test-id="agent-detail-skills"
          >
            {agent.skills.map((skill) => (
              <li
                key={skill.id}
                className="rounded-2xl border border-border p-4"
              >
                <p className="text-sm font-semibold text-foreground">{skill.name}</p>
                <p className="mt-1 text-xs text-muted-foreground">{skill.description}</p>
                {skill.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {skill.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="default"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
