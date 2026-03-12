import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ChartElement,
  EditablePresentation,
  ImageElement,
  PresentationSlide,
  RichTextParagraph,
  RichTextRun,
  ShapeElement,
  SlideElement,
  TableElement,
  TextBoxElement,
} from '@orka/types';
import { Button, Flex, Text } from '@orka/ui';
import { cn } from '@orka/utils';
import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';

interface PresentationEditorProps {
  presentation: EditablePresentation;
  onChange?: (presentation: EditablePresentation) => void;
  readOnly?: boolean;
}

// ── Helpers ──

function flattenParagraphs(paragraphs: RichTextParagraph[]): string {
  return paragraphs.map((p) => p.runs.map((r) => r.text).join('')).join('\n');
}

function rebuildParagraphs(text: string, original: RichTextParagraph[]): RichTextParagraph[] {
  const lines = text.split('\n');
  return lines.map((line, i) => {
    const basePara = original[i] ?? original[0];
    const baseRun = basePara?.runs[0];
    return {
      ...basePara,
      runs: [
        {
          ...(baseRun ?? {}),
          text: line,
        },
      ],
    };
  });
}

// ── Slide Thumbnail ──

function SlideThumbnail({
  slide,
  index,
  isActive,
  onClick,
  theme,
}: {
  slide: PresentationSlide;
  index: number;
  isActive: boolean;
  onClick: () => void;
  theme: EditablePresentation['theme'];
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative w-full overflow-hidden rounded-lg border-2 transition-all',
        isActive ? 'border-primary shadow-md' : 'border-border hover:border-primary/50'
      )}
      data-test-id={`slide-thumbnail-${index}`}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-white">
        <SlideCanvas
          slide={slide}
          theme={theme}
          scale={0.15}
          interactive={false}
        />
      </div>
      <div className="bg-surface px-2 py-1">
        <Text
          as="span"
          typography="body-xs-regular"
          className="text-muted-foreground"
        >
          {index + 1}
        </Text>
      </div>
    </button>
  );
}

// ── Inline Text Editor ──

function InlineTextEditor({
  element,
  theme,
  onCommit,
}: {
  element: TextBoxElement;
  theme: EditablePresentation['theme'];
  onCommit: (paragraphs: RichTextParagraph[]) => void;
}) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current) {
      editorRef.current.focus();
      // Place cursor at end
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(editorRef.current);
      range.collapse(false);
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }, []);

  const handleBlur = () => {
    const text = editorRef.current?.innerText ?? '';
    onCommit(rebuildParagraphs(text, element.paragraphs));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      editorRef.current?.blur();
    }
    // Stop propagation to prevent canvas click handler
    e.stopPropagation();
  };

  const justifyMap = {
    top: 'flex-start',
    middle: 'center',
    bottom: 'flex-end',
  } as const;

  const baseRun = element.paragraphs[0]?.runs[0];

  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden"
      style={{
        justifyContent: justifyMap[element.verticalAlign ?? 'top'],
        padding: element.padding ? `${element.padding}%` : undefined,
        backgroundColor: element.background ?? 'transparent',
        borderRadius: element.borderRadius ? `${element.borderRadius}px` : undefined,
      }}
    >
      {/* biome-ignore lint/a11y/useSemanticElements: contentEditable div used as rich text editor */}
      <div
        ref={editorRef}
        role="textbox"
        tabIndex={0}
        contentEditable
        suppressContentEditableWarning
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        className="w-full cursor-text outline-none"
        style={{
          fontSize: baseRun?.fontSize ? `${baseRun.fontSize}px` : undefined,
          fontWeight: baseRun?.bold ? 700 : undefined,
          fontStyle: baseRun?.italic ? 'italic' : undefined,
          color: baseRun?.color ?? theme.colors.text,
          fontFamily: baseRun?.fontFamily ?? theme.fonts.body,
          textAlign: element.paragraphs[0]?.align ?? 'left',
          lineHeight: element.paragraphs[0]?.lineHeight ?? 1.4,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
        }}
        data-test-id={`inline-text-editor-${element.id}`}
      >
        {flattenParagraphs(element.paragraphs)}
      </div>
    </div>
  );
}

// ── Inline Table Cell Editor ──

function InlineTableCellEditor({
  value,
  onCommit,
  style,
}: {
  value: string;
  onCommit: (value: string) => void;
  style?: React.CSSProperties;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  const handleBlur = () => {
    onCommit(inputRef.current?.value ?? value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      inputRef.current?.blur();
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      onCommit(value); // cancel: restore original
    }
    e.stopPropagation();
  };

  return (
    <input
      ref={inputRef}
      defaultValue={value}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className="w-full bg-white px-2 py-1 text-xs outline-none ring-2 ring-inset ring-primary"
      style={style}
      data-test-id="inline-table-cell-editor"
    />
  );
}

// ── Slide Canvas (메인 렌더링) ──

function SlideCanvas({
  slide,
  theme,
  scale = 1,
  interactive = true,
  onElementSelect,
  selectedElementId,
  editingElementId,
  onElementDoubleClick,
  onElementChange,
}: {
  slide: PresentationSlide;
  theme: EditablePresentation['theme'];
  scale?: number;
  interactive?: boolean;
  onElementSelect?: (id: string | null) => void;
  selectedElementId?: string | null;
  editingElementId?: string | null;
  onElementDoubleClick?: (id: string) => void;
  onElementChange?: (element: SlideElement) => void;
}) {
  const bgColor = slide.background?.color ?? theme.colors.background;
  const bgGradient = slide.background?.gradient;

  const backgroundStyle: React.CSSProperties = bgGradient
    ? {
        background: `linear-gradient(${bgGradient.direction}deg, ${bgGradient.from}, ${bgGradient.to})`,
      }
    : { backgroundColor: bgColor };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: canvas with click-to-deselect
    // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard handled at element level
    <div
      className="relative aspect-[16/9] w-full origin-top-left overflow-hidden"
      style={{
        ...backgroundStyle,
        transform: scale !== 1 ? `scale(${scale})` : undefined,
        transformOrigin: 'top left',
      }}
      onClick={() => interactive && onElementSelect?.(null)}
      data-test-id="slide-canvas"
    >
      {slide.elements.map((element) => (
        <SlideElementRenderer
          key={element.id}
          element={element}
          theme={theme}
          interactive={interactive}
          isSelected={selectedElementId === element.id}
          isEditing={editingElementId === element.id}
          onSelect={() => interactive && onElementSelect?.(element.id)}
          onDoubleClick={() => interactive && onElementDoubleClick?.(element.id)}
          onChange={onElementChange}
        />
      ))}
    </div>
  );
}

// ── Element Renderer ──

function SlideElementRenderer({
  element,
  theme,
  interactive,
  isSelected,
  isEditing,
  onSelect,
  onDoubleClick,
  onChange,
}: {
  element: SlideElement;
  theme: EditablePresentation['theme'];
  interactive: boolean;
  isSelected: boolean;
  isEditing: boolean;
  onSelect: () => void;
  onDoubleClick: () => void;
  onChange?: (element: SlideElement) => void;
}) {
  const style: React.CSSProperties = {
    position: 'absolute',
    left: `${element.position.x}%`,
    top: `${element.position.y}%`,
    width: `${element.position.width}%`,
    height: `${element.position.height}%`,
    transform: element.rotation ? `rotate(${element.rotation}deg)` : undefined,
    opacity: element.opacity ?? 1,
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isEditing) {
      onSelect();
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDoubleClick();
  };

  const handleTextCommit = (paragraphs: RichTextParagraph[]) => {
    if (element.type !== 'text-box' || !onChange) return;
    onChange({ ...element, paragraphs });
  };

  const handleTableCellCommit = (rowIndex: number, colKey: string, value: string) => {
    if (element.type !== 'table' || !onChange) return;
    const newRows = element.rows.map((row, i) =>
      i === rowIndex ? { ...row, [colKey]: value } : row
    );
    onChange({ ...element, rows: newRows });
  };

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: slide element with drag interactions
    // biome-ignore lint/a11y/useKeyWithClickEvents: keyboard handled by parent
    <div
      style={style}
      onClick={interactive ? handleClick : undefined}
      onDoubleClick={interactive ? handleDoubleClick : undefined}
      className={cn(
        interactive && 'cursor-pointer',
        isSelected && !isEditing && 'ring-2 ring-primary ring-offset-1',
        isEditing && 'ring-2 ring-primary'
      )}
      data-test-id={`slide-element-${element.id}`}
    >
      {element.type === 'text-box' &&
        (isEditing ? (
          <InlineTextEditor
            element={element}
            theme={theme}
            onCommit={handleTextCommit}
          />
        ) : (
          <TextBoxRenderer
            element={element}
            theme={theme}
          />
        ))}
      {element.type === 'image' && <ImageRenderer element={element} />}
      {element.type === 'shape' && <ShapeRenderer element={element} />}
      {element.type === 'chart' && (
        <ChartRenderer
          element={element}
          theme={theme}
        />
      )}
      {element.type === 'table' && (
        <SlideTableRenderer
          element={element}
          theme={theme}
          isEditing={isEditing}
          onCellCommit={handleTableCellCommit}
        />
      )}
    </div>
  );
}

// ── TextBox ──

function TextBoxRenderer({
  element,
  theme,
}: {
  element: TextBoxElement;
  theme: EditablePresentation['theme'];
}) {
  const justifyMap = {
    top: 'flex-start',
    middle: 'center',
    bottom: 'flex-end',
  } as const;

  return (
    <div
      className="flex h-full w-full flex-col overflow-hidden"
      style={{
        justifyContent: justifyMap[element.verticalAlign ?? 'top'],
        padding: element.padding ? `${element.padding}%` : undefined,
        backgroundColor: element.background ?? 'transparent',
        borderRadius: element.borderRadius ? `${element.borderRadius}px` : undefined,
      }}
    >
      {element.paragraphs.map((para, i) => (
        <ParagraphRenderer
          key={i}
          paragraph={para}
          theme={theme}
        />
      ))}
    </div>
  );
}

function ParagraphRenderer({
  paragraph,
  theme,
}: {
  paragraph: RichTextParagraph;
  theme: EditablePresentation['theme'];
}) {
  return (
    <p
      style={{
        textAlign: paragraph.align ?? 'left',
        lineHeight: paragraph.lineHeight ?? 1.4,
        marginTop: paragraph.spacing?.before ? `${paragraph.spacing.before}px` : undefined,
        marginBottom: paragraph.spacing?.after ? `${paragraph.spacing.after}px` : '0.25em',
      }}
    >
      {paragraph.runs.map((run, i) => (
        <RunRenderer
          key={i}
          run={run}
          theme={theme}
        />
      ))}
    </p>
  );
}

function RunRenderer({ run, theme }: { run: RichTextRun; theme: EditablePresentation['theme'] }) {
  const style: React.CSSProperties = {
    fontWeight: run.bold ? 700 : undefined,
    fontStyle: run.italic ? 'italic' : undefined,
    textDecoration:
      [run.underline && 'underline', run.strikethrough && 'line-through']
        .filter(Boolean)
        .join(' ') || undefined,
    fontSize: run.fontSize ? `${run.fontSize}px` : undefined,
    color: run.color ?? theme.colors.text,
    fontFamily: run.fontFamily ?? theme.fonts.body,
  };

  if (run.link) {
    return (
      <a
        href={run.link}
        style={style}
        className="text-primary underline"
      >
        {run.text}
      </a>
    );
  }

  return <span style={style}>{run.text}</span>;
}

// ── Image ──

function ImageRenderer({ element }: { element: ImageElement }) {
  return (
    <img
      src={element.src}
      alt={element.alt ?? ''}
      className="h-full w-full"
      style={{
        objectFit: element.objectFit ?? 'contain',
        borderRadius: element.borderRadius ? `${element.borderRadius}px` : undefined,
      }}
    />
  );
}

// ── Shape ──

function ShapeRenderer({ element }: { element: ShapeElement }) {
  const borderRadius =
    element.shape === 'circle' || element.shape === 'ellipse'
      ? '50%'
      : element.shape === 'rounded-rect'
        ? `${element.borderRadius ?? 12}px`
        : undefined;

  return (
    <div
      className="h-full w-full"
      style={{
        backgroundColor: element.fill ?? 'transparent',
        border: element.stroke
          ? `${element.stroke.width}px solid ${element.stroke.color}`
          : undefined,
        borderRadius,
      }}
    />
  );
}

// ── Chart (시각적 플레이스홀더) ──

function ChartRenderer({
  element,
  theme,
}: {
  element: ChartElement;
  theme: EditablePresentation['theme'];
}) {
  const maxValue = Math.max(...element.data.series.flatMap((s) => s.values), 1);

  return (
    <div className="flex h-full w-full flex-col rounded-lg border border-border bg-white p-3">
      <Text
        as="span"
        typography="body-xs-bold"
        className="mb-2 text-foreground"
      >
        {element.chartType.toUpperCase()} Chart
      </Text>
      {element.chartType === 'bar' && (
        <div className="flex flex-1 items-end gap-1">
          {element.data.labels.map((label, i) => (
            <div
              key={label}
              className="flex flex-1 flex-col items-center gap-1"
            >
              <div
                className="w-full rounded-t"
                style={{
                  height: `${((element.data.series[0]?.values[i] ?? 0) / maxValue) * 100}%`,
                  backgroundColor: element.data.series[0]?.color ?? theme.colors.primary,
                  minHeight: '4px',
                }}
              />
              <Text
                as="span"
                typography="body-xs-regular"
                className="truncate text-muted-foreground"
              >
                {label}
              </Text>
            </div>
          ))}
        </div>
      )}
      {element.chartType !== 'bar' && (
        <Flex
          align="center"
          justify="center"
          className="flex-1 text-muted-foreground"
        >
          <Text
            as="span"
            typography="body-xs-regular"
          >
            {element.chartType} 차트 미리보기
          </Text>
        </Flex>
      )}
    </div>
  );
}

// ── Table ──

function SlideTableRenderer({
  element,
  theme,
  isEditing = false,
  onCellCommit,
}: {
  element: TableElement;
  theme: EditablePresentation['theme'];
  isEditing?: boolean;
  onCellCommit?: (rowIndex: number, colKey: string, value: string) => void;
}) {
  const [editingCell, setEditingCell] = useState<{ row: number; col: string } | null>(null);

  const handleCellDoubleClick = (rowIndex: number, colKey: string, e: React.MouseEvent) => {
    if (!isEditing) return;
    e.stopPropagation();
    setEditingCell({ row: rowIndex, col: colKey });
  };

  const handleCellCommit = (rowIndex: number, colKey: string, value: string) => {
    setEditingCell(null);
    onCellCommit?.(rowIndex, colKey, value);
  };

  return (
    <div className="h-full w-full overflow-auto">
      <table className="w-full border-collapse text-xs">
        <thead>
          <tr>
            {element.columns.map((col) => (
              <th
                key={col.key}
                className="border border-border px-2 py-1 text-left font-semibold"
                style={{
                  backgroundColor: element.headerStyle?.background ?? theme.colors.surface,
                  color: element.headerStyle?.color ?? theme.colors.text,
                }}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {element.rows.map((row, i) => (
            <tr
              key={i}
              className={element.stripedRows && i % 2 === 1 ? 'bg-muted/30' : ''}
            >
              {element.columns.map((col) => {
                const cellValue = row[col.key] ?? '';
                const isCellEditing = editingCell?.row === i && editingCell?.col === col.key;

                return (
                  <td
                    key={col.key}
                    className="border border-border"
                    onDoubleClick={(e) => handleCellDoubleClick(i, col.key, e)}
                  >
                    {isCellEditing ? (
                      <InlineTableCellEditor
                        value={cellValue}
                        onCommit={(v) => handleCellCommit(i, col.key, v)}
                      />
                    ) : (
                      <div className="px-2 py-1">{cellValue}</div>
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

export function PresentationEditor({
  presentation,
  onChange,
  readOnly = false,
}: PresentationEditorProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [editingElementId, setEditingElementId] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const currentSlide = presentation.slides[currentSlideIndex];

  const goToPrevSlide = useCallback(() => {
    setCurrentSlideIndex((i) => Math.max(0, i - 1));
    setSelectedElementId(null);
    setEditingElementId(null);
  }, []);

  const goToNextSlide = useCallback(() => {
    setCurrentSlideIndex((i) => Math.min(presentation.slides.length - 1, i + 1));
    setSelectedElementId(null);
    setEditingElementId(null);
  }, [presentation.slides.length]);

  const handleElementSelect = useCallback((id: string | null) => {
    setSelectedElementId(id);
    setEditingElementId(null);
  }, []);

  const handleElementDoubleClick = useCallback(
    (id: string) => {
      if (readOnly) return;
      const el = currentSlide?.elements.find((e) => e.id === id);
      if (!el) return;
      // Only text-box and table support inline editing
      if (el.type === 'text-box' || el.type === 'table') {
        setSelectedElementId(id);
        setEditingElementId(id);
      }
    },
    [readOnly, currentSlide]
  );

  const handleElementChange = useCallback(
    (updatedElement: SlideElement) => {
      if (!onChange) return;
      const updatedSlides = presentation.slides.map((slide, i) => {
        if (i !== currentSlideIndex) return slide;
        return {
          ...slide,
          elements: slide.elements.map((el) => (el.id === updatedElement.id ? updatedElement : el)),
        };
      });
      onChange({ ...presentation, slides: updatedSlides });
      setEditingElementId(null);
    },
    [onChange, presentation, currentSlideIndex]
  );

  if (!currentSlide) return null;

  return (
    <Flex
      direction="column"
      className={cn(
        'overflow-hidden rounded-xl border border-border bg-background',
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : 'h-full'
      )}
      data-test-id="presentation-editor"
    >
      {/* Toolbar */}
      <Flex
        align="center"
        justify="between"
        className="shrink-0 border-b border-border bg-surface px-4 py-2"
      >
        <Flex
          align="center"
          gap={2}
        >
          <Text
            as="span"
            typography="body-sm-bold"
            className="text-foreground"
          >
            {presentation.meta.title}
          </Text>
          <Text
            as="span"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            {currentSlideIndex + 1} / {presentation.slides.length}
          </Text>
        </Flex>
        <Flex
          align="center"
          gap={1}
        >
          {!readOnly && editingElementId && (
            <Text
              as="span"
              typography="body-xs-regular"
              className="mr-2 text-primary"
            >
              편집 중 — Esc로 완료
            </Text>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFullscreen((f) => !f)}
            data-test-id="presentation-fullscreen-toggle"
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </Button>
        </Flex>
      </Flex>

      {/* Main area */}
      <Flex className="flex-1 overflow-hidden">
        {/* Slide panel (thumbnails) */}
        <div className="w-[160px] shrink-0 space-y-2 overflow-y-auto border-r border-border bg-surface p-3">
          {presentation.slides.map((slide, i) => (
            <SlideThumbnail
              key={slide.id}
              slide={slide}
              index={i}
              isActive={i === currentSlideIndex}
              onClick={() => {
                setCurrentSlideIndex(i);
                setSelectedElementId(null);
                setEditingElementId(null);
              }}
              theme={presentation.theme}
            />
          ))}
        </div>

        {/* Canvas area */}
        <Flex
          direction="column"
          align="center"
          justify="center"
          className="flex-1 bg-muted/30 p-6"
        >
          <div className="w-full max-w-[900px] overflow-hidden rounded-lg shadow-xl">
            <SlideCanvas
              slide={currentSlide}
              theme={presentation.theme}
              interactive={!readOnly}
              onElementSelect={handleElementSelect}
              selectedElementId={selectedElementId}
              editingElementId={editingElementId}
              onElementDoubleClick={handleElementDoubleClick}
              onElementChange={handleElementChange}
            />
          </div>

          {/* Navigation */}
          <Flex
            align="center"
            gap={3}
            className="mt-4"
          >
            <Button
              variant="ghost"
              size="sm"
              onClick={goToPrevSlide}
              disabled={currentSlideIndex === 0}
              data-test-id="slide-prev"
            >
              <ChevronLeft size={18} />
            </Button>
            <Text
              as="span"
              typography="body-sm-medium"
              className="text-foreground"
            >
              {currentSlideIndex + 1} / {presentation.slides.length}
            </Text>
            <Button
              variant="ghost"
              size="sm"
              onClick={goToNextSlide}
              disabled={currentSlideIndex === presentation.slides.length - 1}
              data-test-id="slide-next"
            >
              <ChevronRight size={18} />
            </Button>
          </Flex>
        </Flex>
      </Flex>
    </Flex>
  );
}
