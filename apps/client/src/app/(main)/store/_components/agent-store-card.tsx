'use client';

import { Badge, Flex, Text } from '@orka/ui';
import { motion } from 'motion/react';
import Link from 'next/link';
import type { AgentRecord } from '@/queries';

export function AgentStoreCard({ agent, index = 0 }: { agent: AgentRecord; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30, delay: index * 0.05 }}
      whileHover={{ y: -2 }}
      layout
    >
      <Link
        href={`/store/${agent.id}`}
        className="block rounded-3xl border border-border bg-background p-5 transition-shadow hover:shadow-md"
        data-test-id={`store-agent-${agent.id}`}
      >
        <Flex
          align="center"
          gap={3}
          className="mb-3"
        >
          <Flex
            align="center"
            justify="center"
            className="h-12 w-12 rounded-2xl bg-gradient-to-br from-gradient-start to-gradient-end text-lg font-bold text-white shadow-lg"
          >
            {agent.name.slice(0, 1)}
          </Flex>
          <div className="min-w-0 flex-1">
            <Text
              as="h3"
              typography="body-sm-bold"
              lineLimit={1}
            >
              {agent.name}
            </Text>
            <Text
              as="p"
              typography="body-xs-regular"
              className="text-muted-foreground"
            >
              v{agent.version}
            </Text>
          </div>
        </Flex>
        <Text
          as="p"
          typography="body-xs-regular"
          lineLimit={2}
          className="mb-3 leading-relaxed text-muted-foreground"
        >
          {agent.description}
        </Text>
        <Flex
          wrap="wrap"
          gap={1}
        >
          {agent.skills.slice(0, 3).map((skill) => (
            <Badge
              key={skill.id}
              variant="secondary"
            >
              {skill.name}
            </Badge>
          ))}
          {agent.skills.length > 3 && <Badge variant="default">+{agent.skills.length - 3}</Badge>}
        </Flex>
      </Link>
    </motion.div>
  );
}
