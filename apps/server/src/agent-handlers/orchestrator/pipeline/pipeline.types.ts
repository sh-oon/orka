import type { TasksService } from '../../../tasks/tasks.service';

export interface StepMetadata {
  description: string;
  domain: string;
  requires: string[];
  produces: string;
}

export interface StepCatalogEntry extends StepMetadata {
  stepId: string;
}

export interface SharedStateEntry {
  stepId: string;
  output: unknown;
  timestamp: string;
}

export interface SharedState {
  context: {
    topic: string;
    userMessage: string;
    [key: string]: unknown;
  };
  history: SharedStateEntry[];
  nextStep: string | null;
  isFinished: boolean;
  revisionCount: number;
  maxRevisions: number;
}

export interface PipelineStepContext {
  taskId: string;
  agentId: string;
  tasksService: TasksService;
}

export interface PipelineStep {
  readonly stepId: string;
  readonly metadata?: StepMetadata;
  execute(state: SharedState, context: PipelineStepContext): Promise<void>;
}

export interface PipelineDefinition {
  handlerId: string;
  name: string;
  steps: string[];
}

export function getStepOutput<T>(state: SharedState, stepId: string): T | undefined {
  for (let i = state.history.length - 1; i >= 0; i--) {
    if (state.history[i].stepId === stepId) {
      return state.history[i].output as T;
    }
  }
  return undefined;
}
