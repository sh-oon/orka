import type { CellValue, EditableSpreadsheet, SheetColumn, SpreadsheetSheet } from '@orka/types';
import ExcelJS from 'exceljs';

export class SpreadsheetConverter {
  async convert(spreadsheet: EditableSpreadsheet): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = spreadsheet.meta.author ?? 'Orka';
    workbook.title = spreadsheet.meta.title;

    for (const sheet of spreadsheet.sheets) {
      this.addSheet(workbook, sheet, spreadsheet.theme);
    }

    return Buffer.from(await workbook.xlsx.writeBuffer());
  }

  private addSheet(
    workbook: ExcelJS.Workbook,
    sheet: SpreadsheetSheet,
    theme: EditableSpreadsheet['theme']
  ) {
    const ws = workbook.addWorksheet(sheet.name);

    // Column definitions
    ws.columns = sheet.columns.map((col) => ({
      header: col.header,
      key: col.key,
      width: col.width ? col.width / 7 : 15, // px → Excel width units (approx)
    }));

    // Header styling
    const headerRow = ws.getRow(1);
    headerRow.font = {
      bold: true,
      name: theme.fonts.header,
      color: { argb: theme.colors.headerText.replace('#', 'FF') },
    };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: theme.colors.headerBackground.replace('#', 'FF') },
    };
    headerRow.alignment = { vertical: 'middle' };
    headerRow.height = 28;

    // Frozen rows/columns
    ws.views = [
      {
        state: 'frozen',
        xSplit: sheet.frozenColumns ?? 0,
        ySplit: (sheet.frozenRows ?? 0) + 1, // +1 for header
      },
    ];

    // Data rows
    for (const row of sheet.rows) {
      const rowData: Record<string, unknown> = {};

      for (const col of sheet.columns) {
        const cell = row.cells[col.key];
        rowData[col.key] = cell?.value ?? null;
      }

      const excelRow = ws.addRow(rowData);

      // Apply cell styles
      for (let colIdx = 0; colIdx < sheet.columns.length; colIdx++) {
        const col = sheet.columns[colIdx];
        const cell = row.cells[col.key];
        if (!cell?.style) continue;

        const excelCell = excelRow.getCell(colIdx + 1);
        this.applyCellStyle(excelCell, cell, col);
      }

      // Row height
      if (row.height) {
        excelRow.height = row.height;
      }
    }

    // Merged cells
    if (sheet.mergedCells) {
      for (const merge of sheet.mergedCells) {
        ws.mergeCells(
          merge.startRow + 2, // +2: 1-indexed + header row
          merge.startCol + 1,
          merge.endRow + 2,
          merge.endCol + 1
        );
      }
    }

    // Alternate row colors
    if (theme.colors.alternateRow) {
      for (let i = 2; i <= ws.rowCount; i++) {
        if (i % 2 === 0) {
          const row = ws.getRow(i);
          row.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: theme.colors.alternateRow!.replace('#', 'FF') },
          };
        }
      }
    }

    // Border for all cells
    const borderStyle: ExcelJS.Border = {
      style: 'thin',
      color: { argb: theme.colors.border.replace('#', 'FF') },
    };
    ws.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: borderStyle,
          left: borderStyle,
          bottom: borderStyle,
          right: borderStyle,
        };
      });
    });
  }

  private applyCellStyle(excelCell: ExcelJS.Cell, cell: CellValue, col: SheetColumn) {
    const style = cell.style;
    if (!style) return;

    // Font
    excelCell.font = {
      bold: style.bold,
      italic: style.italic,
      underline: style.underline,
      color: style.color ? { argb: style.color.replace('#', 'FF') } : undefined,
      size: style.fontSize,
    };

    // Fill
    if (style.background) {
      excelCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: style.background.replace('#', 'FF') },
      };
    }

    // Alignment
    excelCell.alignment = {
      horizontal: style.align as ExcelJS.Alignment['horizontal'],
      vertical: style.verticalAlign as ExcelJS.Alignment['vertical'],
    };

    // Number format
    if (style.numberFormat) {
      excelCell.numFmt = style.numberFormat;
    } else if (col.dataType === 'currency') {
      excelCell.numFmt = '#,##0';
    } else if (col.dataType === 'percent') {
      excelCell.numFmt = '0.0%';
    } else if (col.dataType === 'date') {
      excelCell.numFmt = 'yyyy-mm-dd';
    }

    // Formula
    if (cell.formula) {
      excelCell.value = { formula: cell.formula } as ExcelJS.CellFormulaValue;
    }
  }
}
