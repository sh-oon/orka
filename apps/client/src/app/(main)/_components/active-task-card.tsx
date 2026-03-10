'use client';

import { Flex, Icon, type IconName, Progress, Text } from '@orka/ui';
import { motion } from 'motion/react';
import Link from 'next/link';

export interface ActiveTask {
  id: string;
  title: string;
  progress: number;
  agentName: string;
  status: string;
  icon: IconName;
  color: string;
}

export function ActiveTaskCard({ task, index = 0 }: { task: ActiveTask; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30, delay: index * 0.06 }}
      whileHover={{ y: -2 }}
    >
      <Link
        href={`/activity/${task.id}`}
        className="block"
        data-test-id={`active-task-${task.id}`}
      >
        <div className="rounded-[2rem] border border-border bg-background p-5 shadow-sm transition-shadow hover:shadow-md">
          <Flex
            align="center"
            justify="between"
            className="mb-4"
          >
            <Flex
              align="center"
              gap={3}
            >
              <div className={`${task.color} rounded-2xl p-2.5 text-white shadow-soft-sm`}>
                <Icon
                  name={task.icon}
                  size={20}
                />
              </div>
              <div>
                <Text
                  as="h4"
                  typography="body-sm-bold"
                >
                  {task.title}
                </Text>
                <Text
                  as="p"
                  typography="body-xs-medium"
                  className="text-muted-foreground"
                >
                  {task.agentName} &middot; {task.status}
                </Text>
              </div>
            </Flex>
            <Text
              as="span"
              typography="body-xs-bold"
              className="rounded-full bg-muted px-3 py-1 text-primary"
            >
              {task.progress}%
            </Text>
          </Flex>
          <Progress
            value={task.progress}
            size="md"
          />
        </div>
      </Link>
    </motion.div>
  );
}
