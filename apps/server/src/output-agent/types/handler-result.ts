// ── Output Types ──

export type OutputType = 'text' | 'document' | 'file' | 'data' | 'composite';

// ── Content Types ──

export interface TextContent {
  type: 'text';
  text: string;
  format?: 'plain' | 'markdown';
}

export interface DocumentSection {
  title: string;
  content: string;
  subsections?: DocumentSection[];
}

export interface DocumentContent {
  type: 'document';
  title: string;
  sections: DocumentSection[];
}

export interface FileContent {
  type: 'file';
  name: string;
  mimeType: string;
  data: string;
  previewText?: string;
}

export interface DataContent {
  type: 'data';
  schema: string;
  data: Record<string, unknown>;
  displayHint?: DisplayHint;
}

export interface CompositeContent {
  type: 'composite';
  items: Array<TextContent | DocumentContent | FileContent | DataContent>;
}

export type OutputContent =
  | TextContent
  | DocumentContent
  | FileContent
  | DataContent
  | CompositeContent;

// ── Display Hints ──

export interface TableDisplayHint {
  type: 'table';
  columns: Array<{ key: string; label: string; width?: string }>;
  sortable?: boolean;
  pageSize?: number;
}

export interface ChartDisplayHint {
  type: 'chart';
  chartType: 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'scatter';
  xAxis: string;
  yAxis: string;
  groupBy?: string;
}

export interface ListDisplayHint {
  type: 'list';
  titleKey: string;
  descriptionKey?: string;
  iconKey?: string;
}

export interface StatDisplayHint {
  type: 'stat';
  valueKey: string;
  labelKey: string;
  trendKey?: string;
}

export type DisplayHint = TableDisplayHint | ChartDisplayHint | ListDisplayHint | StatDisplayHint;

// ── Render Hint ──

export interface RenderHint {
  layout?: 'full' | 'compact' | 'card' | 'modal' | 'fullscreen';
  downloadable?: boolean;
  previewable?: boolean;
}

// ── Metadata ──

export interface OutputMetadata {
  duration?: number;
  tokenUsage?: { input: number; output: number };
  qualityScore?: number;
  tags?: string[];
  renderHint?: RenderHint;
}

// ── Render Target ──

export interface PresentationTarget {
  type: 'presentation';
  style?: string;
  orientation?: 'landscape' | 'portrait';
  slideCount?: number;
}

export interface StyledDocumentTarget {
  type: 'styled-document';
  style?: string;
  toc?: boolean;
}

export interface ChartTarget {
  type: 'chart';
  library?: string;
  interactive?: boolean;
  size?: { width: number; height: number };
}

export interface DiagramImageTarget {
  type: 'diagram-image';
  format?: 'svg' | 'png';
  background?: 'transparent' | 'white' | 'dark';
}

export interface DashboardWidget {
  dataKey: string;
  displayAs: 'chart' | 'stat' | 'table' | 'list' | 'text';
  span?: { col: number; row: number };
}

export interface DashboardTarget {
  type: 'dashboard';
  style?: string;
  widgets?: DashboardWidget[];
}

export type RenderTarget =
  | PresentationTarget
  | StyledDocumentTarget
  | ChartTarget
  | DiagramImageTarget
  | DashboardTarget;

// ── Handler Result ──

export interface HandlerResult {
  type: OutputType;
  content: OutputContent;
  metadata?: OutputMetadata;
  renderAs?: RenderTarget;
}
