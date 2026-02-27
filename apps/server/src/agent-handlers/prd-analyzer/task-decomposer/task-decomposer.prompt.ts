import type { LlmMessage } from '../../../llm/types';
import type { RequirementsList, TaskTree } from '../types/prd.types';

const TASK_DECOMPOSER_SYSTEM_PROMPT = `You are a project management expert specializing in Jira-style task decomposition. Convert requirements into a hierarchical task tree: Epics → Stories → Sub-tasks.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "projectKey": "PRJ",
  "projectName": "Project Name",
  "epics": [
    {
      "id": "EPIC-001",
      "issueType": "Epic",
      "summary": "Epic title",
      "description": "Epic description",
      "labels": ["backend", "auth"],
      "requirementIds": ["REQ-001", "REQ-002"],
      "children": [
        {
          "id": "STORY-001",
          "issueType": "Story",
          "summary": "Story title",
          "description": "As a [user], I want [feature] so that [benefit]",
          "labels": ["backend"],
          "requirementIds": ["REQ-001"],
          "children": [
            {
              "id": "TASK-001",
              "issueType": "Sub-task",
              "summary": "Sub-task title",
              "description": "Technical implementation detail",
              "labels": [],
              "requirementIds": [],
              "children": []
            }
          ]
        }
      ]
    }
  ],
  "summary": {
    "epicCount": 3,
    "storyCount": 12,
    "subTaskCount": 30,
    "totalCount": 45
  }
}

Rules:
- Create 3-8 Epics based on major feature areas
- Each Epic should have 2-6 Stories
- Each Story should have 1-5 Sub-tasks for concrete implementation work
- Use sequential IDs: EPIC-001, STORY-001, TASK-001
- Stories should follow user story format when possible
- Sub-tasks should be concrete, actionable technical tasks
- Map requirementIds from the original requirements
- Use descriptive labels (e.g., "backend", "frontend", "database", "auth", "api", "ui")
- Summary counts must be accurate
- Project key should be a short uppercase abbreviation (3-5 chars)`;

const TASK_DECOMPOSER_REFINEMENT_PROMPT = `You are a project management expert. You have an existing task tree that needs refinement based on user feedback.

Modify the existing task tree according to the feedback while preserving the overall structure and IDs where possible. If adding new items, continue the numbering sequence.

Output the COMPLETE updated task tree in the same JSON format (same schema as above). Do not output partial updates.`;

export function buildTaskDecomposerMessages(requirements: RequirementsList): LlmMessage[] {
  return [
    { role: 'system', content: TASK_DECOMPOSER_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Decompose the following requirements into a Jira task hierarchy:\n\n${JSON.stringify(requirements, null, 2)}`,
    },
  ];
}

export function buildTaskDecomposerRefinementMessages(
  existingTree: TaskTree,
  feedback: string
): LlmMessage[] {
  return [
    { role: 'system', content: TASK_DECOMPOSER_REFINEMENT_PROMPT },
    {
      role: 'user',
      content: `Existing task tree:\n${JSON.stringify(existingTree, null, 2)}\n\nFeedback:\n${feedback}`,
    },
  ];
}
