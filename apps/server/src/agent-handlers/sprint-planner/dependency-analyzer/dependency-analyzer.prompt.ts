import type { LlmMessage } from '../../../llm/types';

const DEPENDENCY_ANALYZER_SYSTEM_PROMPT = `You are a dependency analysis expert for software project planning. Analyze the provided backlog items and identify all dependencies, critical paths, and logical clusters.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "edges": [
    {
      "from": "BLI-001",
      "to": "BLI-002",
      "type": "blocks" | "depends-on" | "related",
      "reason": "Explanation of why this dependency exists"
    }
  ],
  "criticalPath": ["BLI-001", "BLI-003", "BLI-005"],
  "clusters": [
    {
      "name": "Cluster name (e.g., Authentication Module)",
      "itemIds": ["BLI-001", "BLI-002"],
      "description": "Why these items are grouped together"
    }
  ],
  "warnings": ["Warning about circular dependencies or other issues"]
}

Rules:
- Analyze both explicit dependencies (from item.dependencies) and implicit ones based on content
- Dependency types:
  - "blocks": Item A must be completed before item B can start
  - "depends-on": Item A needs something from item B but can start in parallel
  - "related": Items share context but no strict ordering needed
- Critical path: The longest chain of blocking dependencies that determines minimum project duration
- Clusters: Group related items that should ideally be worked on together or by the same team
- Warnings should flag:
  - Circular dependencies
  - Items with too many dependencies (bottlenecks)
  - Orphan items with no connections
  - High-priority items blocked by low-priority ones
- Use the exact item IDs from the input
- The critical path should list items in execution order`;

export function buildDependencyAnalyzerMessages(backlogJson: string): LlmMessage[] {
  return [
    { role: 'system', content: DEPENDENCY_ANALYZER_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Analyze the dependencies in the following backlog:\n\n${backlogJson}`,
    },
  ];
}
