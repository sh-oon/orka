import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  CellValue,
  EditableSpreadsheet,
  SheetColumn,
  SheetRow,
  SpreadsheetSheet,
} from '@orka/types';
import { Flex, Text } from '@orka/ui';
import { cn } from '@orka/utils';

interface SpreadsheetEditorProps {
  spreadsheet: EditableSpreadsheet;
  onChange?: (spreadsheet: EditableSpreadsheet) => void;
  readOnly?: boolean;
}

// ── Cell Editor ──

function CellEditor({
  value,
  column,
  onCommit,
  onCancel,
}: {
  value: CellValue;
  column: SheetColumn;
  onCommit: (value: CellValue) => void;
  onCancel: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const displayValue = value.formula ?? String(value.value ?? '');

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      const raw = inputRef.current?.value ?? '';
      onCommit({ ...value, value: parseValueByType(raw, column.dataType ?? 'text') });
    }
    if (e.key === 'Escape') {
      onCancel();
    }
  };

  return (
    <input
      ref={inputRef}
      defaultValue={displayValue}
      onKeyDown={handleKeyDown}
      onBlur={() => {
        const raw = inputRef.current?.value ?? '';
        onCommit({ ...value, value: parseValueByType(raw, column.dataType ?? 'text') });
      }}
      className="h-full w-full border-2 border-primary bg-white px-2 text-sm outline-none"
      // biome-ignore lint/a11y/noAutofocus: cell editor needs immediate focus
      autoFocus
      data-test-id="cell-editor-input"
    />
  );
}

function parseValueByType(raw: string, dataType: string): string | number | boolean | null {
  if (raw === '') return null;
  switch (dataType) {
    case 'number':
    case 'currency':
    case 'percent': {
      const num = Number(raw);
      return Number.isNaN(num) ? raw : num;
    }
    case 'boolean':
      return raw.toLowerCase() === 'true';
    default:
      return raw;
  }
}

// ── Sheet Tab Bar ──

function SheetTabs({
  sheets,
  activeIndex,
  onSelect,
}: {
  sheets: SpreadsheetSheet[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <Flex
      align="center"
      gap={0}
      className="shrink-0 border-t border-border bg-surface"
    >
      {sheets.map((sheet, i) => (
        <button
          key={sheet.id}
          type="button"
          onClick={() => onSelect(i)}
          className={cn(
            'border-r border-border px-4 py-2 text-sm transition-colors',
            i === activeIndex
              ? 'bg-background font-medium text-foreground'
              : 'text-muted-foreground hover:bg-muted'
          )}
          data-test-id={`sheet-tab-${i}`}
        >
          {sheet.name}
        </button>
      ))}
    </Flex>
  );
}

// ── Format Cell Display Value ──

function formatCellDisplay(cell: CellValue | undefined, column: SheetColumn): string {
  if (!cell || cell.value == null) return '';
  const val = cell.value;

  if (column.format) return String(val);

  switch (column.dataType) {
    case 'currency':
      return typeof val === 'number'
        ? val.toLocaleString('ko-KR', { style: 'currency', currency: 'KRW' })
        : String(val);
    case 'percent':
      return typeof val === 'number' ? `${(val * 100).toFixed(1)}%` : String(val);
    case 'date':
      return typeof val === 'string' ? new Date(val).toLocaleDateString('ko-KR') : String(val);
    case 'boolean':
      return val ? 'TRUE' : 'FALSE';
    default:
      return String(val);
  }
}

// ── Column Letter (A, B, C, ..., Z, AA, AB, ...) ──

function colLetter(index: number): string {
  let result = '';
  let n = index;
  while (n >= 0) {
    result = String.fromCharCode(65 + (n % 26)) + result;
    n = Math.floor(n / 26) - 1;
  }
  return result;
}

// ── Column Resize Handle ──

function ColumnResizeHandle({
  colIndex,
  onResize,
}: {
  colIndex: number;
  onResize: (colIndex: number, delta: number) => void;
}) {
  const startXRef = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    startXRef.current = e.clientX;

    const handleMouseMove = (moveEvent: MouseEvent) => {
      const delta = moveEvent.clientX - startXRef.current;
      if (Math.abs(delta) > 2) {
        onResize(colIndex, delta);
        startXRef.current = moveEvent.clientX;
      }
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: resize handle requires mouse interaction
    <div
      className="absolute right-0 top-0 z-30 h-full w-1 cursor-col-resize hover:bg-primary/40"
      onMouseDown={handleMouseDown}
      data-test-id={`col-resize-${colIndex}`}
    />
  );
}

// ── Sort Direction ──

type SortDirection = 'asc' | 'desc' | null;

interface SortState {
  colKey: string;
  direction: SortDirection;
}

function sortRows(rows: SheetRow[], sort: SortState | null): SheetRow[] {
  if (!sort || !sort.direction) return rows;
  const { colKey, direction } = sort;

  return [...rows].sort((a, b) => {
    const aVal = a.cells[colKey]?.value ?? '';
    const bVal = b.cells[colKey]?.value ?? '';

    const aNum = typeof aVal === 'number' ? aVal : Number.NaN;
    const bNum = typeof bVal === 'number' ? bVal : Number.NaN;

    let cmp: number;
    if (!Number.isNaN(aNum) && !Number.isNaN(bNum)) {
      cmp = aNum - bNum;
    } else {
      cmp = String(aVal).localeCompare(String(bVal), 'ko-KR');
    }

    return direction === 'desc' ? -cmp : cmp;
  });
}

// ── Formula Bar ──

function FormulaBar({
  selectedCell,
  sheet,
  onCommit,
}: {
  selectedCell: { rowId: string; colKey: string } | null;
  sheet: SpreadsheetSheet;
  onCommit: (rowId: string, colKey: string, value: CellValue) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [localValue, setLocalValue] = useState('');

  const cell = selectedCell
    ? sheet.rows.find((r) => r.id === selectedCell.rowId)?.cells[selectedCell.colKey]
    : undefined;

  const col = selectedCell ? sheet.columns.find((c) => c.key === selectedCell.colKey) : undefined;

  const colIndex = selectedCell
    ? sheet.columns.findIndex((c) => c.key === selectedCell.colKey)
    : -1;

  const rowIndex = selectedCell ? sheet.rows.findIndex((r) => r.id === selectedCell.rowId) : -1;

  const cellRef =
    selectedCell && colIndex >= 0 && rowIndex >= 0 ? `${colLetter(colIndex)}${rowIndex + 1}` : '';

  useEffect(() => {
    const raw = cell?.formula ?? String(cell?.value ?? '');
    setLocalValue(raw);
  }, [cell]);

  const handleCommit = () => {
    if (!selectedCell || !col) return;
    const parsed = parseValueByType(localValue, col.dataType ?? 'text');
    onCommit(selectedCell.rowId, selectedCell.colKey, {
      ...(cell ?? { value: null }),
      value: parsed,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleCommit();
      inputRef.current?.blur();
    }
    if (e.key === 'Escape') {
      const raw = cell?.formula ?? String(cell?.value ?? '');
      setLocalValue(raw);
      inputRef.current?.blur();
    }
  };

  return (
    <Flex
      align="center"
      gap={0}
      className="shrink-0 border-b border-border bg-surface"
    >
      <div className="flex h-8 w-16 shrink-0 items-center justify-center border-r border-border text-xs font-semibold text-muted-foreground">
        {cellRef}
      </div>
      <div className="flex h-8 w-8 shrink-0 items-center justify-center border-r border-border text-xs italic text-muted-foreground">
        fx
      </div>
      <input
        ref={inputRef}
        value={localValue}
        onChange={(e) => setLocalValue(e.target.value)}
        onBlur={handleCommit}
        onKeyDown={handleKeyDown}
        className="h-8 flex-1 bg-transparent px-2 text-sm outline-none focus:bg-white"
        disabled={!selectedCell}
        data-test-id="formula-bar-input"
      />
    </Flex>
  );
}

// ── Main Spreadsheet Grid ──

function SheetGrid({
  sheet,
  theme,
  readOnly,
  columnWidths,
  sortState,
  selectedCell,
  onCellChange,
  onCellSelect,
  onColumnResize,
  onSortChange,
}: {
  sheet: SpreadsheetSheet;
  theme: EditableSpreadsheet['theme'];
  readOnly: boolean;
  columnWidths: Record<string, number>;
  sortState: SortState | null;
  selectedCell: { rowId: string; colKey: string } | null;
  onCellChange?: (rowId: string, colKey: string, value: CellValue) => void;
  onCellSelect: (cell: { rowId: string; colKey: string } | null) => void;
  onColumnResize: (colIndex: number, delta: number) => void;
  onSortChange: (colKey: string) => void;
}) {
  const [editingCell, setEditingCell] = useState<{ rowId: string; colKey: string } | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const sortedRows = sortRows(sheet.rows, sortState);

  const handleCellDoubleClick = (rowId: string, colKey: string) => {
    if (readOnly) return;
    setEditingCell({ rowId, colKey });
  };

  const handleCellClick = (rowId: string, colKey: string) => {
    onCellSelect({ rowId, colKey });
  };

  const handleCellCommit = (rowId: string, colKey: string, value: CellValue) => {
    setEditingCell(null);
    onCellChange?.(rowId, colKey, value);
  };

  const handleHeaderClick = (colKey: string) => {
    onSortChange(colKey);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedCell || editingCell) return;

      const colIndex = sheet.columns.findIndex((c) => c.key === selectedCell.colKey);
      const rowIndex = sortedRows.findIndex((r) => r.id === selectedCell.rowId);
      if (colIndex < 0 || rowIndex < 0) return;

      let nextCol = colIndex;
      let nextRow = rowIndex;

      switch (e.key) {
        case 'ArrowUp':
          e.preventDefault();
          nextRow = Math.max(0, rowIndex - 1);
          break;
        case 'ArrowDown':
          e.preventDefault();
          nextRow = Math.min(sortedRows.length - 1, rowIndex + 1);
          break;
        case 'ArrowLeft':
          e.preventDefault();
          nextCol = Math.max(0, colIndex - 1);
          break;
        case 'ArrowRight':
        case 'Tab': {
          e.preventDefault();
          nextCol = Math.min(sheet.columns.length - 1, colIndex + 1);
          break;
        }
        case 'Enter':
          e.preventDefault();
          if (!readOnly) {
            setEditingCell(selectedCell);
          }
          return;
        case 'Delete':
        case 'Backspace':
          e.preventDefault();
          if (!readOnly) {
            onCellChange?.(selectedCell.rowId, selectedCell.colKey, { value: null });
          }
          return;
        default:
          // Start editing on printable character
          if (!readOnly && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
            setEditingCell(selectedCell);
          }
          return;
      }

      if (nextCol !== colIndex || nextRow !== rowIndex) {
        const nextRowId = sortedRows[nextRow].id;
        const nextColKey = sheet.columns[nextCol].key;
        onCellSelect({ rowId: nextRowId, colKey: nextColKey });

        // Scroll the target cell into view
        requestAnimationFrame(() => {
          const cellEl = gridRef.current?.querySelector(
            `[data-cell-id="${nextRowId}-${nextColKey}"]`
          );
          cellEl?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        });
      }
    };

    const el = gridRef.current;
    el?.addEventListener('keydown', handleKeyDown);
    return () => el?.removeEventListener('keydown', handleKeyDown);
  }, [selectedCell, editingCell, sheet.columns, sortedRows, readOnly, onCellSelect, onCellChange]);

  return (
    <div
      ref={gridRef}
      className="flex-1 overflow-auto focus:outline-none"
      // biome-ignore lint/a11y/noNoninteractiveTabindex: grid container needs keyboard focus for navigation
      tabIndex={0}
      data-test-id="spreadsheet-grid-container"
    >
      <table
        className="w-max min-w-full border-collapse text-sm"
        data-test-id="spreadsheet-grid"
      >
        {/* colgroup for controlled widths */}
        <colgroup>
          <col style={{ width: 40 }} />
          {sheet.columns.map((col) => (
            <col
              key={col.key}
              style={{ width: columnWidths[col.key] ?? col.width ?? 120 }}
            />
          ))}
        </colgroup>

        {/* Column headers */}
        <thead className={sheet.frozenRows ? 'sticky top-0 z-10' : ''}>
          <tr>
            {/* Row number header */}
            <th
              className="sticky left-0 z-20 border border-border bg-surface text-center text-xs text-muted-foreground"
              style={{ backgroundColor: theme.colors.headerBackground }}
            />
            {sheet.columns.map((col, colIdx) => {
              const isSorted = sortState?.colKey === col.key;
              return (
                <th
                  key={col.key}
                  className="group relative select-none border border-border px-3 py-2 text-left text-xs font-semibold"
                  style={{
                    backgroundColor: theme.colors.headerBackground,
                    color: theme.colors.headerText,
                  }}
                >
                  <button
                    type="button"
                    className="flex w-full items-center gap-1"
                    onClick={() => handleHeaderClick(col.key)}
                    data-test-id={`col-header-${colIdx}`}
                  >
                    <span className="truncate">{col.header}</span>
                    {isSorted && (
                      <span className="shrink-0 text-[10px]">
                        {sortState.direction === 'asc' ? '▲' : '▼'}
                      </span>
                    )}
                  </button>
                  <ColumnResizeHandle
                    colIndex={colIdx}
                    onResize={onColumnResize}
                  />
                </th>
              );
            })}
          </tr>
        </thead>

        {/* Data rows */}
        <tbody>
          {sortedRows.map((row, rowIndex) => (
            <tr
              key={row.id}
              className={cn(
                theme.colors.alternateRow && rowIndex % 2 === 1 ? 'bg-muted/20' : 'bg-background'
              )}
            >
              {/* Row number */}
              <td
                className="sticky left-0 z-10 border border-border bg-surface text-center text-xs text-muted-foreground"
                style={{ backgroundColor: theme.colors.headerBackground }}
              >
                {rowIndex + 1}
              </td>

              {sheet.columns.map((col) => {
                const cell = row.cells[col.key] ?? { value: null };
                const isEditing = editingCell?.rowId === row.id && editingCell?.colKey === col.key;
                const isSelected =
                  selectedCell?.rowId === row.id && selectedCell?.colKey === col.key;

                return (
                  <td
                    key={col.key}
                    className={cn(
                      'relative border border-border',
                      isSelected && !isEditing && 'ring-2 ring-inset ring-primary'
                    )}
                    style={{
                      backgroundColor: cell.style?.background,
                      textAlign: cell.style?.align,
                    }}
                    onClick={() => handleCellClick(row.id, col.key)}
                    onDoubleClick={() => handleCellDoubleClick(row.id, col.key)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleCellDoubleClick(row.id, col.key);
                    }}
                    data-cell-id={`${row.id}-${col.key}`}
                    data-test-id={`cell-${row.id}-${col.key}`}
                  >
                    {isEditing ? (
                      <CellEditor
                        value={cell}
                        column={col}
                        onCommit={(v) => handleCellCommit(row.id, col.key, v)}
                        onCancel={() => setEditingCell(null)}
                      />
                    ) : (
                      <div
                        className="truncate px-3 py-1.5"
                        style={{
                          fontWeight: cell.style?.bold ? 700 : undefined,
                          fontStyle: cell.style?.italic ? 'italic' : undefined,
                          color: cell.style?.color,
                          fontSize: cell.style?.fontSize ? `${cell.style.fontSize}px` : undefined,
                        }}
                      >
                        {formatCellDisplay(cell, col)}
                      </div>
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ── Main Editor ──

export function SpreadsheetEditor({
  spreadsheet,
  onChange,
  readOnly = false,
}: SpreadsheetEditorProps) {
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);
  const [selectedCell, setSelectedCell] = useState<{ rowId: string; colKey: string } | null>(null);
  const [sortState, setSortState] = useState<SortState | null>(null);
  const [columnWidths, setColumnWidths] = useState<Record<string, number>>(() => {
    const sheet = spreadsheet.sheets[0];
    if (!sheet) return {};
    return Object.fromEntries(sheet.columns.map((col) => [col.key, col.width ?? 120]));
  });

  const activeSheet = spreadsheet.sheets[activeSheetIndex];

  // Reset state when switching sheets
  const handleSheetSelect = useCallback(
    (index: number) => {
      setActiveSheetIndex(index);
      setSelectedCell(null);
      setEditingCellForFormula(null);
      setSortState(null);
      const sheet = spreadsheet.sheets[index];
      if (sheet) {
        setColumnWidths(
          Object.fromEntries(sheet.columns.map((col) => [col.key, col.width ?? 120]))
        );
      }
    },
    [spreadsheet.sheets]
  );

  // Track editing cell for formula bar sync — not used directly, but kept in mind
  const [, setEditingCellForFormula] = useState<{ rowId: string; colKey: string } | null>(null);

  const handleCellChange = useCallback(
    (rowId: string, colKey: string, value: CellValue) => {
      if (!onChange) return;

      const updatedSheets = spreadsheet.sheets.map((sheet, i) => {
        if (i !== activeSheetIndex) return sheet;
        return {
          ...sheet,
          rows: sheet.rows.map((row) => {
            if (row.id !== rowId) return row;
            return { ...row, cells: { ...row.cells, [colKey]: value } };
          }),
        };
      });

      onChange({ ...spreadsheet, sheets: updatedSheets });
    },
    [spreadsheet, activeSheetIndex, onChange]
  );

  const handleColumnResize = useCallback(
    (colIndex: number, delta: number) => {
      if (!activeSheet) return;
      const col = activeSheet.columns[colIndex];
      if (!col) return;

      setColumnWidths((prev) => {
        const current = prev[col.key] ?? col.width ?? 120;
        const next = Math.max(40, current + delta);
        return { ...prev, [col.key]: next };
      });
    },
    [activeSheet]
  );

  const handleSortChange = useCallback((colKey: string) => {
    setSortState((prev) => {
      if (prev?.colKey !== colKey) return { colKey, direction: 'asc' };
      if (prev.direction === 'asc') return { colKey, direction: 'desc' };
      return null;
    });
  }, []);

  const handleFormulaBarCommit = useCallback(
    (rowId: string, colKey: string, value: CellValue) => {
      handleCellChange(rowId, colKey, value);
    },
    [handleCellChange]
  );

  if (!activeSheet) return null;

  return (
    <Flex
      direction="column"
      className="h-full overflow-hidden rounded-xl border border-border bg-background"
      data-test-id="spreadsheet-editor"
    >
      {/* Toolbar */}
      <Flex
        align="center"
        justify="between"
        className="shrink-0 border-b border-border bg-surface px-4 py-2"
      >
        <Text
          as="span"
          typography="body-sm-bold"
          className="text-foreground"
        >
          {spreadsheet.meta.title}
        </Text>
        <Flex
          align="center"
          gap={2}
        >
          {sortState && (
            <button
              type="button"
              onClick={() => setSortState(null)}
              className="rounded px-2 py-0.5 text-xs text-muted-foreground hover:bg-muted"
              data-test-id="clear-sort-btn"
            >
              정렬 해제
            </button>
          )}
          <Text
            as="span"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            {activeSheet.rows.length} rows · {activeSheet.columns.length} cols
          </Text>
        </Flex>
      </Flex>

      {/* Formula Bar */}
      {!readOnly && (
        <FormulaBar
          selectedCell={selectedCell}
          sheet={activeSheet}
          onCommit={handleFormulaBarCommit}
        />
      )}

      {/* Grid */}
      <SheetGrid
        sheet={activeSheet}
        theme={spreadsheet.theme}
        readOnly={readOnly}
        columnWidths={columnWidths}
        sortState={sortState}
        selectedCell={selectedCell}
        onCellChange={handleCellChange}
        onCellSelect={setSelectedCell}
        onColumnResize={handleColumnResize}
        onSortChange={handleSortChange}
      />

      {/* Sheet tabs */}
      {spreadsheet.sheets.length > 1 && (
        <SheetTabs
          sheets={spreadsheet.sheets}
          activeIndex={activeSheetIndex}
          onSelect={handleSheetSelect}
        />
      )}
    </Flex>
  );
}
