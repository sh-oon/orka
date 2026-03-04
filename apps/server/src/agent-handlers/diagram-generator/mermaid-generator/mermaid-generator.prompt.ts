import type { LlmMessage } from '../../../llm/types';

const MERMAID_GENERATOR_SYSTEM_PROMPT = `You are a Mermaid diagram code generation expert. Given a diagram plan with nodes, edges, and groups, generate valid Mermaid syntax code.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "diagramType": "flowchart" | "sequence" | "class" | "entity-relationship" | "state" | "architecture" | "gantt" | "mindmap" | "pie",
  "title": "Diagram title",
  "mermaidCode": "Complete Mermaid code as a single string",
  "explanation": "Brief explanation of the diagram structure and key elements"
}

Rules:
- Generate syntactically valid Mermaid code that renders without errors
- Use the correct Mermaid diagram type declaration:
  - flowchart: "flowchart TB" or "flowchart LR"
  - sequence: "sequenceDiagram"
  - class: "classDiagram"
  - entity-relationship: "erDiagram"
  - state: "stateDiagram-v2"
  - architecture: "flowchart TB" (use flowchart with subgraphs for architecture)
  - gantt: "gantt"
  - mindmap: "mindmap"
  - pie: "pie"
- Node shapes in flowcharts:
  - rectangle: [label]
  - rounded: (label)
  - circle: ((label))
  - diamond: {label}
  - hexagon: {{label}}
  - parallelogram: [/label/]
  - cylinder: [(label)]
  - stadium: ([label])
  - subroutine: [[label]]
- Edge notation:
  - arrow: -->
  - dotted arrow: -.->
  - thick arrow: ==>
  - bidirectional: <-->
  - labeled: -->|label|
- Use subgraph blocks for groups
- Apply style definitions when specified in the plan
- Escape special characters in labels (quotes, brackets)
- Keep the code clean and readable with proper indentation
- The mermaidCode field must contain the complete diagram code as a single string with newlines (\\n)
- Do NOT wrap the mermaid code in markdown fences
- The explanation should describe the diagram flow and highlight key relationships`;

export function buildMermaidGeneratorMessages(planJson: string): LlmMessage[] {
  return [
    { role: 'system', content: MERMAID_GENERATOR_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Generate Mermaid code from the following diagram plan:\n\n${planJson}`,
    },
  ];
}
