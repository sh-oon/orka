// ─── Intent Analyzer output ─────────────────────────────────────────────────

export type DiagramType =
  | 'flowchart'
  | 'sequence'
  | 'class'
  | 'entity-relationship'
  | 'state'
  | 'architecture'
  | 'gantt'
  | 'mindmap'
  | 'pie';

export type DiagramDirection = 'TB' | 'BT' | 'LR' | 'RL';

export interface DiagramEntity {
  id: string;
  name: string;
  type: string;
  description: string;
}

export interface DiagramRelationship {
  from: string;
  to: string;
  label: string;
  type: string;
}

export interface DiagramSubgroup {
  name: string;
  entityIds: string[];
}

export interface DiagramIntent {
  diagramType: DiagramType;
  title: string;
  direction: DiagramDirection;
  entities: DiagramEntity[];
  relationships: DiagramRelationship[];
  subgroups: DiagramSubgroup[];
  summary: string;
}

// ─── Diagram Planner output ─────────────────────────────────────────────────

export interface DiagramNode {
  id: string;
  label: string;
  shape: string;
  style?: string;
}

export interface DiagramEdge {
  from: string;
  to: string;
  label: string;
  style?: string;
}

export interface DiagramGroup {
  name: string;
  nodeIds: string[];
}

export interface DiagramPlan {
  diagramType: DiagramType;
  title: string;
  direction: DiagramDirection;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  groups: DiagramGroup[];
  layoutNotes: string;
}

// ─── Mermaid Generator output ───────────────────────────────────────────────

export interface MermaidOutput {
  diagramType: DiagramType;
  title: string;
  mermaidCode: string;
  explanation: string;
}

// ─── Diagram Reviewer output ────────────────────────────────────────────────

export type DiagramIssueSeverity = 'error' | 'warning' | 'suggestion';

export interface DiagramIssue {
  severity: DiagramIssueSeverity;
  description: string;
  suggestion: string;
}

export interface DiagramReview {
  isValid: boolean;
  overallScore: number;
  issues: DiagramIssue[];
  refinedMermaidCode: string;
  improvements: string[];
}
