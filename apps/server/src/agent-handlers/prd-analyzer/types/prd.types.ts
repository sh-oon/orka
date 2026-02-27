// ─── Document Parser output ──────────────────────────────────────────────────

export interface DocumentSection {
  id: string;
  title: string;
  content: string;
  type: 'overview' | 'feature' | 'technical' | 'constraint' | 'timeline' | 'other';
  subsections?: DocumentSection[];
}

export interface ParsedDocument {
  title: string;
  summary: string;
  sections: DocumentSection[];
  metadata: {
    documentType: 'prd' | 'spec' | 'requirements' | 'general';
    estimatedComplexity: 'low' | 'medium' | 'high';
  };
}

// ─── Requirement Extractor output ────────────────────────────────────────────

export type RequirementCategory = 'functional' | 'non-functional' | 'constraint' | 'assumption';
export type RequirementPriority = 'must-have' | 'should-have' | 'could-have' | 'wont-have';

export interface Requirement {
  id: string;
  title: string;
  description: string;
  category: RequirementCategory;
  priority: RequirementPriority;
  acceptanceCriteria: string[];
  dependencies: string[];
}

export interface RequirementsList {
  projectName: string;
  requirements: Requirement[];
  summary: {
    total: number;
    byCategory: Record<RequirementCategory, number>;
    byPriority: Record<RequirementPriority, number>;
  };
}

// ─── Task Decomposer output ─────────────────────────────────────────────────

export type JiraIssueType = 'Epic' | 'Story' | 'Sub-task';

export interface JiraTask {
  id: string;
  issueType: JiraIssueType;
  summary: string;
  description: string;
  labels: string[];
  requirementIds: string[];
  children: JiraTask[];
}

export interface TaskTree {
  projectKey: string;
  projectName: string;
  epics: JiraTask[];
  summary: {
    epicCount: number;
    storyCount: number;
    subTaskCount: number;
    totalCount: number;
  };
}

// ─── Estimator output ────────────────────────────────────────────────────────

export type TaskPriority = 'highest' | 'high' | 'medium' | 'low' | 'lowest';
export type TaskComplexity = 'low' | 'medium' | 'high';

export interface EstimatedTask extends JiraTask {
  storyPoints?: number;
  priority: TaskPriority;
  complexity: TaskComplexity;
  children: EstimatedTask[];
}

export interface EstimatedTaskTree {
  projectKey: string;
  projectName: string;
  epics: EstimatedTask[];
  summary: {
    epicCount: number;
    storyCount: number;
    subTaskCount: number;
    totalCount: number;
    totalStoryPoints: number;
    estimatedTotalDays: number;
  };
}
