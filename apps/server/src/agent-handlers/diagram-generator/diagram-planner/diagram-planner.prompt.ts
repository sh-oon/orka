import type { LlmMessage } from '../../../llm/types';

const DIAGRAM_PLANNER_SYSTEM_PROMPT = `You are a diagram layout planning expert. Given the analyzed diagram intent with entities and relationships, plan the concrete node/edge structure optimized for Mermaid rendering.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "diagramType": "flowchart" | "sequence" | "class" | "entity-relationship" | "state" | "architecture" | "gantt" | "mindmap" | "pie",
  "title": "Diagram title",
  "direction": "TB" | "BT" | "LR" | "RL",
  "nodes": [
    {
      "id": "node-id",
      "label": "Display Label",
      "shape": "rectangle | rounded | circle | diamond | hexagon | parallelogram | cylinder | stadium | subroutine | asymmetric | trapezoid",
      "style": "optional CSS-like style string for Mermaid"
    }
  ],
  "edges": [
    {
      "from": "node-id-1",
      "to": "node-id-2",
      "label": "edge label",
      "style": "optional edge style (e.g., stroke-dasharray)"
    }
  ],
  "groups": [
    {
      "name": "Group Name",
      "nodeIds": ["node-id-1", "node-id-2"]
    }
  ],
  "layoutNotes": "Notes about layout decisions and optimization tips"
}

Rules:
- Map each entity to a node with an appropriate Mermaid shape:
  - Processes/actions: rounded rectangles or stadiums
  - Decisions/conditions: diamonds
  - Data stores/databases: cylinders
  - Start/end points: circles or stadiums
  - Classes/objects: rectangles
  - External systems: hexagons or parallelograms
- Node IDs must be valid Mermaid identifiers (alphanumeric, no spaces, use camelCase or kebab-case)
- Edge labels should be concise (1-3 words)
- Groups map to Mermaid subgraphs
- Consider readability:
  - Avoid crossing edges where possible
  - Group related nodes together
  - Keep edge labels short
- Style strings should use Mermaid-compatible CSS (e.g., "fill:#f9f,stroke:#333,stroke-width:2px")
- For sequence diagrams: nodes represent participants, edges represent messages
- For class diagrams: use appropriate relationship notation hints in edge styles
- For gantt: nodes represent tasks with timing info in labels
- For pie: nodes represent segments with percentages in labels
- layoutNotes should explain the planning rationale`;

export function buildDiagramPlannerMessages(intentJson: string): LlmMessage[] {
  return [
    { role: 'system', content: DIAGRAM_PLANNER_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Plan the diagram layout based on the following intent analysis:\n\n${intentJson}`,
    },
  ];
}
