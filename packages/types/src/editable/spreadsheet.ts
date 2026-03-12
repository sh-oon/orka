// ── Editable Spreadsheet Schema ──
// 서버(생성) ↔ 클라이언트(시트 편집) ↔ Export(.xlsx 변환)의 공통 계약

// ── Spreadsheet ──

export interface EditableSpreadsheet {
  type: 'spreadsheet';
  meta: SpreadsheetMeta;
  theme: SpreadsheetTheme;
  sheets: SpreadsheetSheet[];
}

export interface SpreadsheetMeta {
  title: string;
  author?: string;
}

export interface SpreadsheetTheme {
  colors: SpreadsheetColorScheme;
  fonts: SpreadsheetFontScheme;
}

export interface SpreadsheetColorScheme {
  primary: string;
  headerBackground: string;
  headerText: string;
  border: string;
  alternateRow?: string;
}

export interface SpreadsheetFontScheme {
  header: string;
  body: string;
}

// ── Sheet ──

export interface SpreadsheetSheet {
  id: string;
  name: string;
  columns: SheetColumn[];
  rows: SheetRow[];
  mergedCells?: MergedCellRange[];
  charts?: SheetChart[];
  frozenRows?: number;
  frozenColumns?: number;
}

// ── Column ──

export interface SheetColumn {
  key: string;
  header: string;
  width?: number;
  dataType?: CellDataType;
  format?: string;
}

export type CellDataType = 'text' | 'number' | 'currency' | 'percent' | 'date' | 'boolean';

// ── Row ──

export interface SheetRow {
  id: string;
  cells: Record<string, CellValue>;
  height?: number;
}

export interface CellValue {
  value: string | number | boolean | null;
  formula?: string;
  style?: CellStyle;
}

export interface CellStyle {
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  color?: string;
  background?: string;
  align?: 'left' | 'center' | 'right';
  verticalAlign?: 'top' | 'middle' | 'bottom';
  fontSize?: number;
  numberFormat?: string;
  border?: {
    top?: BorderStyle;
    right?: BorderStyle;
    bottom?: BorderStyle;
    left?: BorderStyle;
  };
}

export interface BorderStyle {
  color: string;
  width: 'thin' | 'medium' | 'thick';
}

// ── Merged Cells ──

export interface MergedCellRange {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

// ── Chart (시트 내 삽입형) ──

export interface SheetChartDataRef {
  sheetId: string;
  labelRange: string;
  dataRange: string;
  seriesName?: string;
}

export interface SheetChart {
  id: string;
  chartType: 'bar' | 'line' | 'pie' | 'donut' | 'area' | 'scatter';
  title?: string;
  position: { row: number; col: number; width: number; height: number };
  dataRefs: SheetChartDataRef[];
  showLegend?: boolean;
}
