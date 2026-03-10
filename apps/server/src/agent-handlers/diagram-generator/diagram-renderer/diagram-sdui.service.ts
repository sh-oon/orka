import { Injectable } from '@nestjs/common';
import type { SDUIComponent, SDUIScreen } from '@orka/types';
import {
  alert,
  body,
  caption,
  code,
  heading,
  hstack,
  list,
  resetIdCounter,
  section,
  stat,
  vstack,
} from '../../shared/sdui-helpers';
import type {
  DiagramIntent,
  DiagramIssue,
  DiagramReview,
  MermaidOutput,
} from '../types/diagram.types';

@Injectable()
export class DiagramSduiService {
  buildDiagramScreen(
    intent: DiagramIntent,
    mermaid: MermaidOutput,
    review: DiagramReview
  ): SDUIScreen {
    resetIdCounter();

    const finalMermaidCode = review.refinedMermaidCode || mermaid.mermaidCode;

    const children: SDUIComponent[] = [
      heading(`Diagram: ${intent.title}`, 1),
      this.buildSummaryStats(intent, review),
      this.buildDiagramSection(finalMermaidCode),
      this.buildExplanationSection(mermaid.explanation),
      this.buildEntitiesSection(intent),
    ];

    if (review.improvements.length > 0) {
      children.push(this.buildImprovementsSection(review.improvements));
    }

    if (review.issues.length > 0) {
      children.push(this.buildIssuesSection(review.issues));
    }

    return {
      id: `diagram-${intent.diagramType}-${Date.now()}`,
      title: `Diagram: ${intent.title}`,
      root: vstack(children, 6),
    };
  }

  private buildSummaryStats(intent: DiagramIntent, review: DiagramReview): SDUIComponent {
    return hstack(
      [
        stat('타입', intent.diagramType),
        stat('엔티티', String(intent.entities.length)),
        stat('관계', String(intent.relationships.length)),
        stat('품질', `${review.overallScore}/10`),
      ],
      4
    );
  }

  private buildDiagramSection(mermaidCode: string): SDUIComponent {
    return section(
      '다이어그램',
      [code(mermaidCode), caption('Mermaid 호환 뷰어에서 렌더링 가능')],
      false
    );
  }

  private buildExplanationSection(explanation: string): SDUIComponent {
    return section('설명', [body(explanation)]);
  }

  private buildEntitiesSection(intent: DiagramIntent): SDUIComponent {
    const entityItems = intent.entities.map((entity) => ({
      id: entity.id,
      title: entity.name,
      subtitle: `${entity.type} — ${entity.description}`,
    }));

    return section('엔티티', [list(entityItems)]);
  }

  private buildImprovementsSection(improvements: string[]): SDUIComponent {
    const items = improvements.map((improvement, index) => ({
      id: `improvement-${index}`,
      title: improvement,
    }));

    return section('적용된 개선', [list(items)]);
  }

  private buildIssuesSection(issues: DiagramIssue[]): SDUIComponent {
    const alertComponents = issues.map((issue) => {
      const variant =
        issue.severity === 'error'
          ? ('error' as const)
          : issue.severity === 'warning'
            ? ('warning' as const)
            : ('info' as const);

      return alert(
        `${issue.description}\n${issue.suggestion}`,
        variant,
        issue.severity.toUpperCase()
      );
    });

    return section('참고', alertComponents);
  }
}
