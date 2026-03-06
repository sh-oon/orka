'use client';

import { Badge, Divider, Flex, Text } from '@a2a/ui';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useAgent } from '@/queries';

export default function AgentDetailRoute() {
  const params = useParams<{ id: string }>();
  const { data: agent } = useAgent(params.id);

  return (
    <div
      className="min-h-screen bg-white dark:bg-gray-950"
      style={{ paddingTop: 'var(--sat)' }}
    >
      {/* Header */}
      <Flex
        as="header"
        align="center"
        gap={3}
        className="px-4 py-3"
      >
        <Link
          href="/store"
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
          data-test-id="agent-detail-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <Text
          as="h1"
          typography="body-sm-bold"
        >
          에이전트 상세
        </Text>
      </Flex>

      {/* Agent hero */}
      <div className="px-6 pb-6">
        <Flex
          align="center"
          gap={4}
        >
          <Flex
            align="center"
            justify="center"
            className="h-16 w-16 rounded-3xl bg-gradient-to-br from-gradient-start to-gradient-end text-2xl font-bold text-white shadow-xl"
          >
            {agent.name.slice(0, 1)}
          </Flex>
          <div>
            <Text
              as="h2"
              typography="title-md-bold"
              data-test-id="agent-detail-name"
            >
              {agent.name}
            </Text>
            <Text
              as="p"
              typography="body-sm-regular"
              className="text-muted-foreground"
            >
              v{agent.version}
            </Text>
          </div>
        </Flex>
        <Text
          as="p"
          typography="body-sm-regular"
          className="mt-4 leading-relaxed text-muted-foreground"
        >
          {agent.description}
        </Text>
      </div>

      {/* Capabilities */}
      <Divider />
      <section className="px-6 py-5">
        <Text
          as="h3"
          typography="body-sm-bold"
          className="mb-3"
        >
          기능
        </Text>
        <Flex
          wrap="wrap"
          gap={2}
        >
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
        </Flex>
      </section>

      {/* Skills */}
      <Divider />
      <section className="px-6 py-5">
        <Text
          as="h3"
          typography="body-sm-bold"
          className="mb-3"
        >
          스킬 ({agent.skills.length})
        </Text>
        {agent.skills.length === 0 ? (
          <Text
            as="p"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            등록된 스킬이 없습니다
          </Text>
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
                <Text
                  as="p"
                  typography="body-sm-semibold"
                >
                  {skill.name}
                </Text>
                <Text
                  as="p"
                  typography="body-xs-regular"
                  className="mt-1 text-muted-foreground"
                >
                  {skill.description}
                </Text>
                {skill.tags.length > 0 && (
                  <Flex
                    wrap="wrap"
                    gap={1}
                    className="mt-2"
                  >
                    {skill.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="default"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </Flex>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
