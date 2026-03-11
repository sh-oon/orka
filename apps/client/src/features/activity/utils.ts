import type { Task } from '@orka/types';

export function getTaskPreview(task: Task): string {
  const firstText = task.history?.[0]?.parts.find((p) => p.type === 'text');
  return firstText?.type === 'text' ? firstText.text : '작업 상세 보기';
}
