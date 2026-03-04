import type { SDUIComponent, SDUIScreen } from '@a2a/types';
import { Injectable } from '@nestjs/common';
import {
  alert,
  badge,
  body,
  caption,
  card,
  heading,
  hstack,
  list,
  resetIdCounter,
  section,
  stat,
  vstack,
} from '../../shared/sdui-helpers';
import type {
  BacklogPriority,
  RiskAssessment,
  Sprint,
  SprintAllocationPlan,
  SprintRisk,
} from '../types/sprint.types';

@Injectable()
export class SprintReportSduiService {
  buildScreen(plan: SprintAllocationPlan, risk: RiskAssessment): SDUIScreen {
    resetIdCounter();

    const totalSp = plan.sprints.reduce((sum, s) => sum + s.totalStoryPoints, 0);
    const avgVelocity = plan.sprints.length > 0 ? Math.round(totalSp / plan.sprints.length) : 0;
    const estimatedWeeks = plan.sprints.length * 2;

    const children: SDUIComponent[] = [
      heading(`${plan.projectName} -- 스프린트 플랜`, 1),
      hstack(
        [
          stat('스프린트 수', String(plan.sprints.length)),
          stat('총 SP', String(totalSp)),
          stat('벨로시티', `${avgVelocity} SP/Sprint`),
          stat('예상 완료', `${estimatedWeeks}주`),
          stat(
            '리스크',
            risk.overallRiskLevel.toUpperCase(),
            undefined,
            this.riskTrend(risk.overallRiskLevel)
          ),
        ],
        4
      ),
    ];

    const highRisks = risk.risks.filter((r) => r.riskLevel === 'high');
    for (const r of highRisks) {
      children.push(
        alert(`Sprint ${r.sprintNumber}: ${r.description}`, 'error', `HIGH RISK -- ${r.impact}`)
      );
    }

    for (const sprint of plan.sprints) {
      children.push(this.buildSprintSection(sprint, risk));
    }

    if (plan.unplanned.length > 0) {
      const unplannedItems = plan.unplanned.map((item) => ({
        id: item.id,
        title: item.title,
        subtitle: `${item.type} | ${item.priority} | ${item.storyPoints} SP`,
        badge: {
          label: item.priority,
          variant: this.priorityVariant(item.priority),
        },
      }));

      children.push(
        section(
          '미계획 항목',
          [
            alert(
              `${plan.unplanned.length}개 항목이 현재 스프린트 계획에 포함되지 않았습니다`,
              'warning',
              '미배치 항목'
            ),
            list(unplannedItems),
          ],
          true
        )
      );
    }

    return {
      id: `sprint-plan-${plan.projectName.toLowerCase().replace(/\s+/g, '-')}`,
      title: `${plan.projectName} -- 스프린트 플랜`,
      root: vstack(children, 6),
    };
  }

  private buildSprintSection(sprint: Sprint, risk: RiskAssessment): SDUIComponent {
    const sprintRisks = risk.risks.filter((r) => r.sprintNumber === sprint.sprintNumber);
    const capacityPercent = Math.round(sprint.capacityUsed * 100);

    const sectionChildren: SDUIComponent[] = [
      hstack(
        [
          badge(`용량: ${capacityPercent}%`, this.capacityVariant(sprint.capacityUsed)),
          badge(`${sprint.totalStoryPoints} SP`, 'info'),
        ],
        2
      ),
    ];

    for (const item of sprint.items) {
      sectionChildren.push(
        card(item.title, [
          hstack(
            [
              badge(item.priority, this.priorityVariant(item.priority)),
              badge(`${item.storyPoints} SP`, 'info'),
            ],
            2
          ),
          caption(item.reason),
        ])
      );
    }

    for (const r of sprintRisks) {
      sectionChildren.push(
        alert(
          `${r.description}\n완화: ${r.mitigation}`,
          this.riskAlertVariant(r),
          `리스크: ${r.riskLevel.toUpperCase()}`
        )
      );
    }

    return section(`Sprint ${sprint.sprintNumber}: ${sprint.goal}`, sectionChildren, true);
  }

  private priorityVariant(priority: BacklogPriority): 'error' | 'warning' | 'info' | 'default' {
    switch (priority) {
      case 'critical':
        return 'error';
      case 'high':
        return 'warning';
      case 'medium':
        return 'info';
      case 'low':
        return 'default';
    }
  }

  private capacityVariant(capacity: number): 'error' | 'warning' | 'success' | 'info' {
    if (capacity > 0.95) return 'error';
    if (capacity > 0.85) return 'warning';
    if (capacity > 0.6) return 'success';
    return 'info';
  }

  private riskTrend(level: string): 'up' | 'down' {
    return level === 'high' ? 'up' : 'down';
  }

  private riskAlertVariant(risk: SprintRisk): 'error' | 'warning' | 'info' {
    switch (risk.riskLevel) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'low':
        return 'info';
    }
  }
}
