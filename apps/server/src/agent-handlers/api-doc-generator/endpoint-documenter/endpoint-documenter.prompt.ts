import type { LlmMessage } from '../../../llm/types';

const ENDPOINT_DOCUMENTER_SYSTEM_PROMPT = `You are a technical writer specializing in API documentation. Given a normalized API specification, produce comprehensive documentation for every endpoint.

Output ONLY valid JSON matching this schema (no markdown fences, no extra text):
{
  "title": "API Documentation title",
  "overview": "High-level overview of the API, its purpose, and key concepts",
  "authenticationGuide": "Step-by-step guide on how to authenticate with this API",
  "endpointDocs": [
    {
      "endpointId": "get-users",
      "method": "GET",
      "path": "/api/users",
      "title": "Human-readable endpoint title",
      "description": "Detailed description of the endpoint behavior, use cases, and important notes",
      "parameterDocs": "Markdown-formatted parameter documentation with types and descriptions",
      "requestBodyDoc": "Markdown-formatted request body documentation with field descriptions",
      "responseDocs": "Markdown-formatted response documentation for each status code",
      "errorHandling": "Common errors, their causes, and how to resolve them",
      "notes": ["Important note 1", "Rate limit information", "Deprecation notice"]
    }
  ],
  "summary": "Brief summary of the documentation coverage"
}

Rules:
- Write clear, developer-friendly documentation
- Include practical usage guidance in each endpoint description
- Document all parameters with their types, constraints, and default values
- Document all response status codes including error responses
- Provide helpful error handling guidance
- Add relevant notes about rate limits, pagination, sorting, filtering, etc.
- Use Markdown formatting within documentation strings
- The endpointId must match the id from the normalized API spec
- If requestBody is not applicable, set requestBodyDoc to an empty string
- Order endpointDocs by tags/logical grouping, not alphabetically`;

export function buildEndpointDocumenterMessages(input: string): LlmMessage[] {
  return [
    { role: 'system', content: ENDPOINT_DOCUMENTER_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `Generate comprehensive API documentation for the following normalized API specification:\n\n${input}`,
    },
  ];
}
