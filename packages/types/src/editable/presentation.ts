// ── Editable Presentation Schema ──
// 서버(생성) ↔ 클라이언트(편집) ↔ Export(파일 변환)의 공통 계약

// ── Presentation ──

export interface EditablePresentation {
  type: 'presentation';
  meta: PresentationMeta;
  theme: PresentationTheme;
  slides: PresentationSlide[];
}

export interface PresentationMeta {
  title: string;
  subtitle?: string;
  author?: string;
}

export interface PresentationTheme {
  colors: PresentationColorScheme;
  fonts: PresentationFontScheme;
}

export interface PresentationColorScheme {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textLight: string;
}

export interface PresentationFontScheme {
  heading: string;
  body: string;
}

// ── Slide ──

export type SlideLayout =
  | 'blank'
  | 'title'
  | 'title-content'
  | 'section-header'
  | 'two-column'
  | 'image-full';

export interface SlideBackground {
  type: 'solid' | 'gradient' | 'image';
  color?: string;
  gradient?: { from: string; to: string; direction: number };
  src?: string;
}

export interface PresentationSlide {
  id: string;
  layout: SlideLayout;
  background?: SlideBackground;
  elements: SlideElement[];
  notes?: string;
}

// ── Elements ──
// position: 퍼센트 기반 (0~100), 반응형 에디터 호환

export interface ElementPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BaseElement {
  id: string;
  position: ElementPosition;
  rotation?: number;
  opacity?: number;
  locked?: boolean;
}

// ── Text Box ──

export interface RichTextRun {
  text: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strikethrough?: boolean;
  fontSize?: number;
  color?: string;
  fontFamily?: string;
  link?: string;
}

export interface RichTextParagraph {
  runs: RichTextRun[];
  align?: 'left' | 'center' | 'right';
  lineHeight?: number;
  spacing?: { before?: number; after?: number };
}

export interface TextBoxElement extends BaseElement {
  type: 'text-box';
  paragraphs: RichTextParagraph[];
  verticalAlign?: 'top' | 'middle' | 'bottom';
  padding?: number;
  background?: string;
  borderRadius?: number;
}

// ── Image ──

export interface ImageElement extends BaseElement {
  type: 'image';
  src: string;
  alt?: string;
  objectFit?: 'cover' | 'contain' | 'fill';
  borderRadius?: number;
  placeholder?: string;
}

// ── Shape ──

export type ShapeKind = 'rectangle' | 'rounded-rect' | 'circle' | 'ellipse' | 'line' | 'arrow';

export interface ShapeElement extends BaseElement {
  type: 'shape';
  shape: ShapeKind;
  fill?: string;
  stroke?: { color: string; width: number };
  borderRadius?: number;
}

// ── Chart ──

export interface ChartDataSeries {
  name: string;
  values: number[];
  color?: string;
}

export interface ChartData {
  labels: string[];
  series: ChartDataSeries[];
}

export interface ChartElement extends BaseElement {
  type: 'chart';
  chartType: 'bar' | 'line' | 'pie' | 'donut' | 'area';
  data: ChartData;
  showLegend?: boolean;
  showLabels?: boolean;
}

// ── Table ──

export interface SlideTableColumn {
  key: string;
  header: string;
  width?: number;
}

export interface TableElement extends BaseElement {
  type: 'table';
  columns: SlideTableColumn[];
  rows: Record<string, string>[];
  headerStyle?: { background: string; color: string };
  stripedRows?: boolean;
}

// ── Element Union ──

export type SlideElement =
  | TextBoxElement
  | ImageElement
  | ShapeElement
  | ChartElement
  | TableElement;
