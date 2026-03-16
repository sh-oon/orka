// ── Editable Document Schema ──
// 서버(생성) ↔ 클라이언트(Tiptap 편집) ↔ Export(.docx 변환)의 공통 계약
// Tiptap/ProseMirror JSON 모델과 호환되는 구조

// ── Document ──

export interface EditableDocument {
  type: 'document';
  meta: DocumentMeta;
  theme: DocumentTheme;
  content: DocumentNode[];
}

export interface DocumentMeta {
  title: string;
  subtitle?: string;
  author?: string;
  toc?: boolean;
}

export interface DocumentTheme {
  colors: DocumentColorScheme;
  fonts: DocumentFontScheme;
  pageSize?: 'A4' | 'Letter' | 'Legal';
  orientation?: 'portrait' | 'landscape';
}

export interface DocumentColorScheme {
  primary: string;
  secondary: string;
  text: string;
  textLight: string;
  background: string;
  border: string;
}

export interface DocumentFontScheme {
  heading: string;
  body: string;
  code: string;
}

// ── Nodes ──
// Tiptap/ProseMirror 호환 구조: node → content[] → marks[]

export type DocumentNode =
  | HeadingNode
  | ParagraphNode
  | BulletListNode
  | OrderedListNode
  | BlockquoteNode
  | CodeBlockNode
  | HorizontalRuleNode
  | ImageNode
  | TableNode
  | CalloutNode
  | PageBreakNode;

// ── Block Nodes ──

export interface HeadingNode {
  type: 'heading';
  attrs: { level: 1 | 2 | 3 | 4 | 5 | 6 };
  content: InlineNode[];
}

export interface ParagraphNode {
  type: 'paragraph';
  attrs?: { align?: 'left' | 'center' | 'right' | 'justify' };
  content: InlineNode[];
}

export interface BulletListNode {
  type: 'bullet-list';
  items: ListItemNode[];
}

export interface OrderedListNode {
  type: 'ordered-list';
  attrs?: { start?: number };
  items: ListItemNode[];
}

export interface ListItemNode {
  content: InlineNode[];
  children?: BulletListNode | OrderedListNode;
}

export interface BlockquoteNode {
  type: 'blockquote';
  content: DocumentNode[];
}

export interface CodeBlockNode {
  type: 'code-block';
  attrs?: { language?: string };
  code: string;
}

export interface HorizontalRuleNode {
  type: 'horizontal-rule';
}

export interface PageBreakNode {
  type: 'page-break';
}

// ── Image ──

export interface ImageNode {
  type: 'image';
  attrs: {
    src: string;
    alt?: string;
    width?: number;
    align?: 'left' | 'center' | 'right';
    caption?: string;
  };
}

// ── Table ──

export interface TableNode {
  type: 'table';
  rows: DocumentTableRow[];
}

export interface DocumentTableRow {
  cells: DocumentTableCell[];
}

export interface DocumentTableCell {
  content: InlineNode[];
  attrs?: {
    colspan?: number;
    rowspan?: number;
    header?: boolean;
    background?: string;
    align?: 'left' | 'center' | 'right';
  };
}

// ── Callout ──

export interface CalloutNode {
  type: 'callout';
  attrs: { variant: 'info' | 'warning' | 'success' | 'error' };
  content: InlineNode[];
}

// ── Inline Nodes ──

export interface TextInline {
  type: 'text';
  text: string;
  marks?: InlineMark[];
}

export interface HardBreakInline {
  type: 'hard-break';
}

export type InlineNode = TextInline | HardBreakInline;

// ── Marks (인라인 스타일) ──

export type InlineMark =
  | { type: 'bold' }
  | { type: 'italic' }
  | { type: 'underline' }
  | { type: 'strikethrough' }
  | { type: 'code' }
  | { type: 'link'; attrs: { href: string; title?: string } }
  | { type: 'highlight'; attrs: { color: string } }
  | { type: 'text-style'; attrs: { color?: string; fontSize?: number; fontFamily?: string } };
