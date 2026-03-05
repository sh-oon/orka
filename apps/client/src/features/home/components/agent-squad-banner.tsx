import { Flex, Text } from '@a2a/ui';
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
      <section className="relative overflow-hidden rounded-[2.5rem] bg-primary p-6 text-white shadow-xl dark:bg-gray-800">
        <div className="relative z-10">
          <Text
            as="h3"
            typography="title-sm-bold"
            className="mb-2"
          >
            나의 에이전트 팀
          </Text>
          <Text
            as="p"
            typography="body-xs-regular"
            className="mb-6 leading-relaxed text-primary-foreground dark:text-gray-300"
          >
            {agentCount}명의 전문 에이전트가 24시간 대기 중입니다.
            <br />
            오늘 벌써 {completedToday}개의 업무를 해결했어요.
          </Text>
          <Flex className="-space-x-2">
            {avatarUrls.slice(0, 5).map((url) => (
              <div
                key={url}
                className="h-9 w-9 overflow-hidden rounded-full border-2 border-primary bg-primary dark:border-gray-700 dark:bg-gray-700"
              >
                <img
                  src={url}
                  alt="Agent"
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
            {agentCount > 5 && (
              <Text
                as="div"
                typography="body-xs-bold"
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-primary bg-primary dark:border-gray-700 dark:bg-gray-700"
              >
                +{agentCount - 5}
              </Text>
            )}
          </Flex>
        </div>
        <div className="absolute -bottom-4 -right-4 opacity-10">
          <Sparkles size={140} />
        </div>
      </section>
    </Link>
  );
}
