import { TaskState } from '@orka/prisma';

export const VALID_TRANSITIONS: Record<TaskState, TaskState[]> = {
  SUBMITTED: [TaskState.WORKING, TaskState.CANCELED, TaskState.FAILED],
  WORKING: [TaskState.COMPLETED, TaskState.FAILED, TaskState.CANCELED, TaskState.INPUT_REQUIRED],
  INPUT_REQUIRED: [TaskState.WORKING, TaskState.CANCELED, TaskState.FAILED],
  COMPLETED: [],
  FAILED: [],
  CANCELED: [],
  UNKNOWN: [TaskState.SUBMITTED],
};

export const TERMINAL_STATES: TaskState[] = [
  TaskState.COMPLETED,
  TaskState.FAILED,
  TaskState.CANCELED,
];
