// ─── Spec Parser output ─────────────────────────────────────────────────────

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
export type ParameterLocation = 'path' | 'query' | 'header' | 'cookie';

export interface ApiParameter {
  name: string;
  location: ParameterLocation;
  required: boolean;
  type: string;
  description: string;
}

export interface ApiResponseSchema {
  statusCode: number;
  description: string;
  schema?: string;
}

export interface ApiEndpoint {
  id: string;
  method: HttpMethod;
  path: string;
  summary: string;
  description: string;
  tags: string[];
  parameters: ApiParameter[];
  requestBody?: {
    contentType: string;
    schema: string;
    required: boolean;
  };
  responses: ApiResponseSchema[];
  authentication: boolean;
}

export interface ApiModel {
  name: string;
  description: string;
  properties: {
    name: string;
    type: string;
    required: boolean;
    description: string;
  }[];
}

export interface NormalizedApiSpec {
  title: string;
  version: string;
  baseUrl: string;
  authentication: string;
  endpoints: ApiEndpoint[];
  models: ApiModel[];
  summary: string;
}

// ─── Endpoint Documenter output ─────────────────────────────────────────────

export interface EndpointDocumentation {
  endpointId: string;
  method: HttpMethod;
  path: string;
  title: string;
  description: string;
  parameterDocs: string;
  requestBodyDoc: string;
  responseDocs: string;
  errorHandling: string;
  notes: string[];
}

export interface ApiDocumentation {
  title: string;
  overview: string;
  authenticationGuide: string;
  endpointDocs: EndpointDocumentation[];
  summary: string;
}

// ─── Example Generator output ───────────────────────────────────────────────

export interface CodeExample {
  language: 'curl' | 'javascript' | 'python' | 'typescript';
  code: string;
  description: string;
}

export interface EndpointExamples {
  endpointId: string;
  method: HttpMethod;
  path: string;
  examples: CodeExample[];
}

export interface ApiExamples {
  examples: EndpointExamples[];
  summary: string;
}

// ─── Doc Reviewer output ────────────────────────────────────────────────────

export type DocIssueSeverity = 'error' | 'warning' | 'suggestion';

export interface DocIssue {
  endpointId?: string;
  severity: DocIssueSeverity;
  category: string;
  description: string;
  suggestion: string;
}

export interface DocReview {
  overallScore: number;
  issues: DocIssue[];
  strengths: string[];
  summary: string;
}
