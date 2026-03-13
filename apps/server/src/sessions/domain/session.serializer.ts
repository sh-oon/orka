export function extractTextFromParts(parts: unknown): string {
  if (!Array.isArray(parts)) return '';
  const textPart = parts.find((p: Record<string, unknown>) => p.type === 'text');
  return ((textPart as Record<string, unknown>)?.text as string) ?? '';
}

export function serializeState(state: string): string {
  return state.toLowerCase().replaceAll('_', '-');
}
