import { Injectable } from '@nestjs/common';
import type { SDUIComponent, SDUIScreen } from '@orka/types';
import {
  badge,
  body,
  card,
  heading,
  hstack,
  list,
  resetIdCounter,
  section,
  stat,
  vstack,
} from '../../shared/sdui-helpers';
import type { EstimatedTask, EstimatedTaskTree, JiraTask, TaskTree } from '../types/prd.types';

@Injectable()
export class TaskTreeSduiService {
  buildTaskTreeScreen(tree: TaskTree | EstimatedTaskTree): SDUIScreen {
    resetIdCounter();

    const isEstimated = 'totalStoryPoints' in tree.summary;
    const children: SDUIComponent[] = [
      heading(`${tree.projectName} — 작업 구조`, 1),
      this.buildSummaryStats(tree, isEstimated),
    ];

    for (const epic of tree.epics) {
      children.push(this.buildEpicSection(epic, isEstimated));
    }

    return {
      id: `task-tree-${tree.projectKey}`,
      title: `${tree.projectName} — 작업 구조`,
      root: vstack(children, 6),
    };
  }

  private buildSummaryStats(
    tree: TaskTree | EstimatedTaskTree,
    isEstimated: boolean
  ): SDUIComponent {
    const stats: SDUIComponent[] = [
      stat('Epics', String(tree.summary.epicCount)),
      stat('Stories', String(tree.summary.storyCount)),
      stat('Sub-tasks', String(tree.summary.subTaskCount)),
      stat('Total', String(tree.summary.totalCount)),
    ];

    if (isEstimated) {
      const estimated = tree as EstimatedTaskTree;
      stats.push(stat('Story Points', String(estimated.summary.totalStoryPoints)));
      stats.push(stat('예상 일수', `${estimated.summary.estimatedTotalDays}일`));
    }

    return hstack(stats, 4);
  }

  private buildEpicSection(epic: JiraTask | EstimatedTask, isEstimated: boolean): SDUIComponent {
    const epicBadges: SDUIComponent[] = [badge('Epic', 'info')];

    if (isEstimated && 'priority' in epic) {
      epicBadges.push(
        badge((epic as EstimatedTask).priority, this.priorityVariant(epic as EstimatedTask))
      );
    }

    const epicChildren: SDUIComponent[] = [hstack(epicBadges, 2), body(epic.description)];

    for (const story of epic.children) {
      epicChildren.push(this.buildStoryCard(story, isEstimated));
    }

    return section(epic.summary, epicChildren, true);
  }

  private buildStoryCard(story: JiraTask | EstimatedTask, isEstimated: boolean): SDUIComponent {
    const storyBadges: SDUIComponent[] = [badge('Story', 'success')];

    if (isEstimated && 'storyPoints' in story && story.storyPoints) {
      storyBadges.push(badge(`${(story as EstimatedTask).storyPoints} SP`, 'warning'));
    }

    for (const label of story.labels) {
      storyBadges.push(badge(label, 'default'));
    }

    const cardChildren: SDUIComponent[] = [hstack(storyBadges, 2), body(story.description)];

    if (story.children.length > 0) {
      const subTaskItems = story.children.map((sub) => {
        const subtaskBadge =
          isEstimated && 'storyPoints' in sub && sub.storyPoints
            ? { label: `${(sub as EstimatedTask).storyPoints} SP`, variant: 'warning' as const }
            : undefined;

        return {
          id: sub.id,
          title: sub.summary,
          subtitle: sub.description,
          badge: subtaskBadge,
        };
      });

      cardChildren.push(list(subTaskItems));
    }

    return card(story.summary, cardChildren);
  }

  private priorityVariant(task: EstimatedTask): 'error' | 'warning' | 'info' | 'default' {
    switch (task.priority) {
      case 'highest':
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
      case 'lowest':
        return 'info';
      default:
        return 'default';
    }
  }
}
