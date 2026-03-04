import { Badge } from '@a2a/ui';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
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
        to={`/store/${agent.id}`}
        className="block rounded-3xl border border-border bg-background p-5 transition-shadow hover:shadow-md"
        data-test-id={`store-agent-${agent.id}`}
      >
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gradient-start to-gradient-end text-lg font-bold text-white shadow-lg">
            {agent.name.slice(0, 1)}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-bold text-foreground">{agent.name}</h3>
            <p className="text-[11px] text-muted-foreground">v{agent.version}</p>
          </div>
        </div>
        <p className="mb-3 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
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
          {agent.skills.length > 3 && <Badge variant="default">+{agent.skills.length - 3}</Badge>}
        </div>
      </Link>
    </motion.div>
  );
}
