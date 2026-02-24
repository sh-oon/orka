import type { SDUIComponent, SDUIScreen } from '@a2a/types';
import { Injectable } from '@nestjs/common';
import type { DatabaseService } from '../database/database.service';

/** All screen IDs recognised by this service. */
const AVAILABLE_SCREENS = ['agent-overview', 'task-monitor'] as const;

type ScreenId = (typeof AVAILABLE_SCREENS)[number];

@Injectable()
export class SDUIService {
  constructor(private readonly db: DatabaseService) {}

  /** Return the list of available screen identifiers. */
  getAvailableScreens(): string[] {
    return [...AVAILABLE_SCREENS];
  }

  /** Build and return an SDUIScreen for the requested screen. */
  async getScreen(screenId: string, userId: string): Promise<SDUIScreen | null> {
    switch (screenId as ScreenId) {
      case 'agent-overview':
        return this.buildAgentOverview(userId);
      case 'task-monitor':
        return this.buildTaskMonitor(userId);
      default:
        return null;
    }
  }

  // ─── Screen Builders ────────────────────────────────────────────────────

  private async buildAgentOverview(userId: string): Promise<SDUIScreen> {
    const agents = await this.db.agent.findMany({
      where: { userId },
      include: { _count: { select: { tasks: true } } },
      orderBy: { createdAt: 'desc' },
    });

    const totalAgents = agents.length;
    const activeAgents = agents.filter((a) => a.isActive).length;
    const totalTasks = agents.reduce((sum, a) => sum + a._count.tasks, 0);

    const recentAgents = agents.slice(0, 5);

    const root: SDUIComponent = {
      type: 'stack',
      id: 'agent-overview-root',
      direction: 'vertical',
      gap: 8,
      children: [
        // ── Heading ──
        {
          type: 'text',
          id: 'agent-overview-heading',
          content: 'Agent Overview',
          variant: 'heading1',
        },
        // ── Stats Grid ──
        {
          type: 'grid',
          id: 'agent-overview-stats',
          columns: 3,
          gap: 4,
          children: [
            {
              type: 'stat',
              id: 'stat-total-agents',
              label: 'Total Agents',
              value: String(totalAgents),
            },
            {
              type: 'stat',
              id: 'stat-active-agents',
              label: 'Active Agents',
              value: String(activeAgents),
              change:
                totalAgents > 0
                  ? `${Math.round((activeAgents / totalAgents) * 100)}% of total`
                  : undefined,
              trend: activeAgents > 0 ? 'up' : undefined,
            },
            {
              type: 'stat',
              id: 'stat-total-tasks',
              label: 'Total Tasks',
              value: String(totalTasks),
            },
          ],
        },
        // ── Recent Agents ──
        {
          type: 'section',
          id: 'agent-overview-recent',
          title: 'Recent Agents',
          subtitle: `Showing the latest ${recentAgents.length} agents`,
          collapsible: true,
          children: [
            {
              type: 'list',
              id: 'agent-overview-agent-list',
              items: recentAgents.map((agent) => ({
                id: agent.id,
                title: agent.name,
                subtitle: agent.description || 'No description',
                badge: {
                  label: agent.isActive ? 'Active' : 'Inactive',
                  variant: agent.isActive ? ('success' as const) : ('default' as const),
                },
                href: `/dashboard/agents/${agent.id}`,
              })),
              emptyMessage: 'No agents registered yet. Create your first agent!',
            },
          ],
        },
        // ── Quick Actions ──
        {
          type: 'stack',
          id: 'agent-overview-actions',
          direction: 'horizontal',
          gap: 3,
          children: [
            {
              type: 'button',
              id: 'btn-new-agent',
              label: 'Create New Agent',
              variant: 'primary',
              action: { type: 'navigate', url: '/dashboard/agents/new' },
            },
            {
              type: 'button',
              id: 'btn-view-all',
              label: 'View All Agents',
              variant: 'secondary',
              action: { type: 'navigate', url: '/dashboard/agents' },
            },
          ],
        },
      ],
    };

    return {
      id: 'agent-overview',
      title: 'Agent Overview',
      root,
    };
  }

  private async buildTaskMonitor(userId: string): Promise<SDUIScreen> {
    // Fetch tasks belonging to the user's agents.
    const tasks = await this.db.task.findMany({
      where: { agent: { userId } },
      include: {
        agent: { select: { name: true } },
        statusHistory: { orderBy: { timestamp: 'desc' }, take: 1 },
      },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });

    const rows = tasks.map((task) => ({
      id: task.id,
      agent: task.agent.name,
      state: task.state,
      created: new Date(task.createdAt).toLocaleString(),
    }));

    const root: SDUIComponent = {
      type: 'stack',
      id: 'task-monitor-root',
      direction: 'vertical',
      gap: 8,
      children: [
        // ── Heading ──
        {
          type: 'text',
          id: 'task-monitor-heading',
          content: 'Task Monitor',
          variant: 'heading1',
        },
        // ── Summary alert ──
        {
          type: 'alert',
          id: 'task-monitor-summary',
          title: 'Task Summary',
          message: `You have ${tasks.length} task${tasks.length !== 1 ? 's' : ''} across your agents.`,
          variant: 'info',
        },
        // ── Tasks Table ──
        {
          type: 'table',
          id: 'task-monitor-table',
          columns: [
            { key: 'id', header: 'ID', width: '25%' },
            { key: 'agent', header: 'Agent', width: '25%' },
            { key: 'state', header: 'State', width: '20%' },
            { key: 'created', header: 'Created', width: '30%' },
          ],
          rows,
          emptyMessage: 'No tasks found. Tasks will appear here once your agents start processing.',
        },
        // ── Actions ──
        {
          type: 'stack',
          id: 'task-monitor-actions',
          direction: 'horizontal',
          gap: 3,
          children: [
            {
              type: 'button',
              id: 'btn-refresh-tasks',
              label: 'Refresh',
              variant: 'secondary',
              action: { type: 'refresh' },
            },
            {
              type: 'button',
              id: 'btn-view-agents',
              label: 'View Agents',
              variant: 'ghost',
              action: { type: 'navigate', url: '/dashboard/agents' },
            },
          ],
        },
      ],
    };

    return {
      id: 'task-monitor',
      title: 'Task Monitor',
      root,
    };
  }
}
