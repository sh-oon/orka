import { Injectable } from '@nestjs/common';
import type {
  CellValue,
  EditableSpreadsheet,
  SheetColumn,
  SheetRow,
  SpreadsheetSheet,
  SpreadsheetTarget,
} from '@orka/types';
import type { DataContent, DocumentContent, HandlerResult, TextContent } from '../../types';
import type { OutputRenderer } from '../renderer.interface';

const DEFAULT_THEME: EditableSpreadsheet['theme'] = {
  colors: {
    primary: '#2563EB',
    headerBackground: '#F1F5F9',
    headerText: '#0F172A',
    border: '#E2E8F0',
    alternateRow: '#F8FAFC',
  },
  fonts: {
    header: 'Pretendard',
    body: 'Pretendard',
  },
};

@Injectable()
export class SpreadsheetRenderer implements OutputRenderer {
  readonly targetType = 'spreadsheet' as const;

  async render(result: HandlerResult): Promise<HandlerResult> {
    const target = result.renderAs as SpreadsheetTarget;

    const spreadsheet = this.buildSpreadsheet(result, target);

    return {
      type: 'data',
      content: {
        type: 'data',
        schema: 'editable-spreadsheet',
        data: spreadsheet as unknown as Record<string, unknown>,
      },
      metadata: {
        ...result.metadata,
        renderHint: {
          layout: 'full',
          downloadable: true,
          previewable: true,
        },
      },
    };
  }

  private buildSpreadsheet(result: HandlerResult, target: SpreadsheetTarget): EditableSpreadsheet {
    const sheets = this.contentToSheets(result, target);

    return {
      type: 'spreadsheet',
      meta: {
        title: this.extractTitle(result),
      },
      theme: DEFAULT_THEME,
      sheets,
    };
  }

  private contentToSheets(result: HandlerResult, target: SpreadsheetTarget): SpreadsheetSheet[] {
    switch (result.content.type) {
      case 'data':
        return this.dataContentToSheets(result.content as DataContent, target);
      case 'document':
        return this.documentContentToSheets(result.content as DocumentContent, target);
      case 'text':
        return this.textContentToSheets(result.content as TextContent, target);
      default:
        return this.fallbackSheets(result, target);
    }
  }

  private dataContentToSheets(content: DataContent, target: SpreadsheetTarget): SpreadsheetSheet[] {
    const rows = this.extractArray(content.data);
    if (rows.length === 0) {
      return [this.createEmptySheet(target.sheetName)];
    }

    const keys = this.collectKeys(rows);
    const columns: SheetColumn[] = keys.map((key) => ({
      key,
      header: this.keyToHeader(key),
      dataType: this.inferDataType(rows, key),
    }));

    const sheetRows: SheetRow[] = rows.map((row, i) => ({
      id: `row-${i}`,
      cells: this.recordToCells(row, keys),
    }));

    return [
      {
        id: 'sheet-0',
        name: target.sheetName ?? content.schema ?? 'Sheet 1',
        columns,
        rows: sheetRows,
        frozenRows: 1,
      },
    ];
  }

  private documentContentToSheets(
    content: DocumentContent,
    target: SpreadsheetTarget
  ): SpreadsheetSheet[] {
    const columns: SheetColumn[] = [
      { key: 'section', header: 'Section', width: 200 },
      { key: 'content', header: 'Content', width: 500 },
    ];

    const rows: SheetRow[] = content.sections.map((section, i) => ({
      id: `row-${i}`,
      cells: {
        section: { value: section.title },
        content: { value: section.content },
      },
    }));

    return [
      {
        id: 'sheet-0',
        name: target.sheetName ?? content.title ?? 'Sheet 1',
        columns,
        rows,
        frozenRows: 1,
      },
    ];
  }

  private textContentToSheets(content: TextContent, target: SpreadsheetTarget): SpreadsheetSheet[] {
    const lines = content.text.split('\n').filter((l) => l.trim());
    const columns: SheetColumn[] = [{ key: 'text', header: 'Content', width: 600 }];
    const rows: SheetRow[] = lines.map((line, i) => ({
      id: `row-${i}`,
      cells: { text: { value: line } },
    }));

    return [
      {
        id: 'sheet-0',
        name: target.sheetName ?? 'Sheet 1',
        columns,
        rows,
      },
    ];
  }

  private fallbackSheets(result: HandlerResult, target: SpreadsheetTarget): SpreadsheetSheet[] {
    const columns: SheetColumn[] = [{ key: 'data', header: 'Data', width: 600 }];
    const rows: SheetRow[] = [
      {
        id: 'row-0',
        cells: { data: { value: JSON.stringify(result.content, null, 2) } },
      },
    ];

    return [
      {
        id: 'sheet-0',
        name: target.sheetName ?? 'Sheet 1',
        columns,
        rows,
      },
    ];
  }

  private createEmptySheet(name?: string): SpreadsheetSheet {
    return {
      id: 'sheet-0',
      name: name ?? 'Sheet 1',
      columns: [{ key: 'col-a', header: 'Column A' }],
      rows: [],
    };
  }

  // ── Helpers ──

  private extractArray(data: Record<string, unknown>): Record<string, unknown>[] {
    if (Array.isArray(data)) return data;
    for (const value of Object.values(data)) {
      if (Array.isArray(value)) return value as Record<string, unknown>[];
    }
    return [data];
  }

  private collectKeys(rows: Record<string, unknown>[]): string[] {
    const keySet = new Set<string>();
    for (const row of rows) {
      for (const key of Object.keys(row)) {
        keySet.add(key);
      }
    }
    return [...keySet];
  }

  private keyToHeader(key: string): string {
    return key
      .replace(/([a-z])([A-Z])/g, '$1 $2')
      .replace(/[_-]/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  private inferDataType(rows: Record<string, unknown>[], key: string): SheetColumn['dataType'] {
    const sample = rows.find((r) => r[key] != null)?.[key];
    if (typeof sample === 'number') return 'number';
    if (typeof sample === 'boolean') return 'boolean';
    if (typeof sample === 'string' && !Number.isNaN(Date.parse(sample))) return 'date';
    return 'text';
  }

  private recordToCells(row: Record<string, unknown>, keys: string[]): Record<string, CellValue> {
    const cells: Record<string, CellValue> = {};
    for (const key of keys) {
      const raw = row[key];
      cells[key] = {
        value:
          raw == null
            ? null
            : typeof raw === 'object'
              ? JSON.stringify(raw)
              : (raw as string | number | boolean),
      };
    }
    return cells;
  }

  private extractTitle(result: HandlerResult): string {
    if (result.content.type === 'data') {
      return (result.content as DataContent).schema ?? 'Spreadsheet';
    }
    if (result.content.type === 'document') {
      return (result.content as DocumentContent).title;
    }
    return 'Spreadsheet';
  }
}
