// ─── Backlog Parser output ──────────────────────────────────────────────────

export type BacklogPriority = 'critical' | 'high' | 'medium' | 'low';
export type BacklogItemType = 'feature' | 'bug' | 'tech-debt' | 'spike' | 'improvement';

export interface BacklogItem {
  id: string;
  title: string;
  description: string;
  type: BacklogItemType;
  priority: BacklogPriority;
  storyPoints: number;
  labels: string[];
  dependencies: string[];
}

export interface TeamConfig {
  sprintDurationWeeks: number;
  teamVelocity: number;
  teamSize: number;
}

export interface ParsedBacklog {
  projectName: string;
  items: BacklogItem[];
  teamConfig: TeamConfig;
  summary: string;
}

// ─── Dependency Analyzer output ─────────────────────────────────────────────

export interface DependencyEdge {
  from: string;
  to: string;
  type: 'blocks' | 'depends-on' | 'related';
  reason: string;
}

export interface DependencyCluster {
  name: string;
  itemIds: string[];
  description: string;
}

export interface DependencyGraph {
  edges: DependencyEdge[];
  criticalPath: string[];
  clusters: DependencyCluster[];
  warnings: string[];
}

// ─── Sprint Allocator output ────────────────────────────────────────────────

export interface SprintItem {
  itemId: string;
  title: string;
  storyPoints: number;
  priority: BacklogPriority;
  reason: string;
}

export interface Sprint {
  sprintNumber: number;
  name: string;
  goal: string;
  items: SprintItem[];
  totalStoryPoints: number;
  capacityUsed: number;
}

export interface SprintAllocationPlan {
  projectName: string;
  sprints: Sprint[];
  unplanned: BacklogItem[];
  summary: string;
}

// ─── Risk Assessor output ───────────────────────────────────────────────────

export type RiskLevel = 'high' | 'medium' | 'low';

export interface SprintRisk {
  sprintNumber: number;
  riskLevel: RiskLevel;
  description: string;
  mitigation: string;
  impact: string;
}

export interface RiskAssessment {
  overallRiskLevel: RiskLevel;
  risks: SprintRisk[];
  overCommittedSprints: number[];
  recommendations: string[];
  summary: string;
}
