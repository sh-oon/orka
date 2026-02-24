import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

interface AgentSquadBannerProps {
  agentCount: number;
  completedToday: number;
  avatarUrls: string[];
}

export function AgentSquadBanner({
  agentCount,
  completedToday,
  avatarUrls,
}: AgentSquadBannerProps) {
  return (
    <Link
      to="/store"
      data-test-id="agent-squad-banner"
    >
      <section className="relative overflow-hidden rounded-[2.5rem] bg-indigo-900 p-6 text-white shadow-xl">
        <div className="relative z-10">
          <h3 className="mb-2 text-lg font-bold">나의 에이전트 팀</h3>
          <p className="mb-6 text-xs leading-relaxed text-indigo-200">
            {agentCount}명의 전문 에이전트가 24시간 대기 중입니다.
            <br />
            오늘 벌써 {completedToday}개의 업무를 해결했어요.
          </p>
          <div className="flex -space-x-2">
            {avatarUrls.slice(0, 5).map((url, i) => (
              <div
                key={i}
                className="h-9 w-9 overflow-hidden rounded-full border-2 border-indigo-900 bg-indigo-400"
              >
                <img
                  src={url}
                  alt="Agent"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
            {agentCount > 5 && (
              <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-indigo-900 bg-indigo-700 text-[10px] font-bold">
                +{agentCount - 5}
              </div>
            )}
          </div>
        </div>
        <div className="absolute -bottom-4 -right-4 opacity-10">
          <Sparkles size={140} />
        </div>
      </section>
    </Link>
  );
}
