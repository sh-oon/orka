'use client';

import { Flex, Icon, Text } from '@orka/ui';
import Image from 'next/image';
import Link from 'next/link';

interface AgentSquadBannerProps {
  agentCount: number;
  avatarUrls: string[];
}

export function AgentSquadBanner({ agentCount, avatarUrls }: AgentSquadBannerProps) {
  return (
    <Link
      href="/store"
      data-test-id="agent-squad-banner"
    >
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary to-primary/80 p-5 text-white shadow-lg">
        <Flex
          align="center"
          justify="between"
          className="relative z-10"
        >
          <Flex
            align="center"
            gap={4}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <Icon
                name="cpu"
                size={24}
              />
            </div>
            <div>
              <Text
                as="h3"
                typography="body-md-bold"
                className="mb-0.5"
              >
                AI 에이전트 둘러보기
              </Text>
              <Text
                as="p"
                typography="body-xs-regular"
                className="text-white/80"
              >
                {agentCount}개의 전문 에이전트가 대기 중
              </Text>
            </div>
          </Flex>
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
            <Icon
              name="chevron-right"
              size={18}
            />
          </div>
        </Flex>

        {avatarUrls.length > 0 && (
          <Flex className="relative z-10 mt-4 -space-x-2">
            {avatarUrls.slice(0, 5).map((url) => (
              <div
                key={url}
                className="relative h-8 w-8 overflow-hidden rounded-full border-2 border-white/30"
              >
                <Image
                  src={url}
                  alt="Agent"
                  fill
                  className="object-cover"
                />
              </div>
            ))}
            {agentCount > 5 && (
              <Text
                as="div"
                typography="body-xs-bold"
                className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-white/30 bg-white/20"
              >
                +{agentCount - 5}
              </Text>
            )}
          </Flex>
        )}

        {/* Background decoration */}
        <div className="absolute -right-6 -top-6 h-32 w-32 rounded-full bg-white/5" />
        <div className="absolute -bottom-4 -right-4 h-20 w-20 rounded-full bg-white/5" />
      </section>
    </Link>
  );
}
