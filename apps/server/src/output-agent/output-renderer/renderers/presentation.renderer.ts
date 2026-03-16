import { Injectable } from '@nestjs/common';
import type {
  ChartData,
  ChartElement,
  EditablePresentation,
  PresentationSlide,
  PresentationTheme,
  RichTextParagraph,
  RichTextRun,
  ShapeElement,
  SlideBackground,
  SlideElement,
  TableElement,
  TextBoxElement,
} from '@orka/types';
import type { SlideHints } from '../../../agent-handlers/doc-generator/types/pipeline.types';
import type { DocumentContent, DocumentSection, HandlerResult, TextContent } from '../../types';
import type { OutputRenderer } from '../renderer.interface';

// ── Theme Presets ──

const THEMES: Record<string, PresentationTheme> = {
  blue: {
    colors: {
      primary: '#2563EB',
      secondary: '#7C3AED',
      accent: '#F59E0B',
      background: '#FFFFFF',
      surface: '#F8FAFC',
      text: '#0F172A',
      textLight: '#64748B',
    },
    fonts: { heading: 'Pretendard', body: 'Pretendard' },
  },
  dark: {
    colors: {
      primary: '#60A5FA',
      secondary: '#A78BFA',
      accent: '#FBBF24',
      background: '#0F172A',
      surface: '#1E293B',
      text: '#F8FAFC',
      textLight: '#94A3B8',
    },
    fonts: { heading: 'Pretendard', body: 'Pretendard' },
  },
  green: {
    colors: {
      primary: '#059669',
      secondary: '#0891B2',
      accent: '#F97316',
      background: '#FFFFFF',
      surface: '#F0FDF4',
      text: '#052E16',
      textLight: '#6B7280',
    },
    fonts: { heading: 'Pretendard', body: 'Pretendard' },
  },
};

const CHART_PALETTE = ['#2563EB', '#7C3AED', '#059669', '#F59E0B', '#EF4444', '#EC4899'];

// ── Slide Background Generators ──

function titleBackground(theme: PresentationTheme): SlideBackground {
  return {
    type: 'gradient',
    gradient: { from: theme.colors.primary, to: theme.colors.secondary, direction: 135 },
  };
}

function sectionHeaderBackground(theme: PresentationTheme): SlideBackground {
  return {
    type: 'gradient',
    gradient: { from: theme.colors.surface, to: theme.colors.background, direction: 180 },
  };
}

function accentBackground(theme: PresentationTheme): SlideBackground {
  return { type: 'solid', color: theme.colors.surface };
}

// ── Markdown Parsing Utilities ──

interface ParsedBlock {
  type: 'heading' | 'paragraph' | 'list' | 'table' | 'image' | 'number-stat';
  level?: number;
  text?: string;
  items?: string[];
  ordered?: boolean;
  headers?: string[];
  rows?: string[][];
  src?: string;
  alt?: string;
  label?: string;
  value?: string;
  unit?: string;
}

function parseMarkdownBlocks(text: string): ParsedBlock[] {
  const lines = text.split('\n');
  const blocks: ParsedBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Empty line — skip
    if (!line.trim()) {
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,3})\s+(.+)/);
    if (headingMatch) {
      blocks.push({ type: 'heading', level: headingMatch[1].length, text: headingMatch[2] });
      i++;
      continue;
    }

    // Image
    const imageMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)/);
    if (imageMatch) {
      blocks.push({ type: 'image', alt: imageMatch[1], src: imageMatch[2] });
      i++;
      continue;
    }

    // Table
    if (line.includes('|') && lines[i + 1]?.match(/^\|[\s-:|]+\|$/)) {
      const headerCells = line
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      i += 2; // skip header + separator
      const rowData: string[][] = [];
      while (i < lines.length && lines[i].includes('|')) {
        const cells = lines[i]
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean);
        rowData.push(cells);
        i++;
      }
      blocks.push({ type: 'table', headers: headerCells, rows: rowData });
      continue;
    }

    // Unordered list
    if (line.match(/^\s*[-*]\s+/)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^\s*[-*]\s+/)) {
        items.push(lines[i].replace(/^\s*[-*]\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', items, ordered: false });
      continue;
    }

    // Ordered list
    if (line.match(/^\s*\d+\.\s+/)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].match(/^\s*\d+\.\s+/)) {
        items.push(lines[i].replace(/^\s*\d+\.\s+/, ''));
        i++;
      }
      blocks.push({ type: 'list', items, ordered: true });
      continue;
    }

    // Number stat pattern: "1,234건" or "45.6%" etc.
    const statMatch = line.match(/^([0-9,.]+\s*[%건명개원억만달러$€£¥]+)\s*(.*)$/);
    if (statMatch) {
      blocks.push({ type: 'number-stat', value: statMatch[1], label: statMatch[2] });
      i++;
      continue;
    }

    // Regular paragraph
    let paragraphText = line;
    i++;
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].match(/^#{1,3}\s/) &&
      !lines[i].match(/^\s*[-*]\s+/) &&
      !lines[i].match(/^\s*\d+\.\s+/) &&
      !lines[i].includes('|') &&
      !lines[i].match(/^!\[/)
    ) {
      paragraphText += `\n${lines[i]}`;
      i++;
    }
    blocks.push({ type: 'paragraph', text: paragraphText });
  }

  return blocks;
}

function parseInlineRuns(text: string): RichTextRun[] {
  const runs: RichTextRun[] = [];
  const regex = /(\*\*(.+?)\*\*)|(\*(.+?)\*)|(`(.+?)`)|([^*`]+)/g;
  let match: RegExpExecArray | null = regex.exec(text);

  while (match !== null) {
    if (match[2]) {
      runs.push({ text: match[2], bold: true });
    } else if (match[4]) {
      runs.push({ text: match[4], italic: true });
    } else if (match[6]) {
      runs.push({ text: match[6], fontSize: 14, color: '#6366F1' });
    } else if (match[7]) {
      runs.push({ text: match[7] });
    }
    match = regex.exec(text);
  }

  return runs.length > 0 ? runs : [{ text }];
}

// ── Element Factories ──

let elementCounter = 0;

function nextId(prefix: string): string {
  return `${prefix}-${elementCounter++}`;
}

function createTextBox(
  position: { x: number; y: number; width: number; height: number },
  paragraphs: RichTextParagraph[],
  opts?: {
    verticalAlign?: TextBoxElement['verticalAlign'];
    padding?: number;
    background?: string;
    borderRadius?: number;
  }
): TextBoxElement {
  return {
    type: 'text-box',
    id: nextId('tb'),
    position,
    paragraphs,
    verticalAlign: opts?.verticalAlign,
    padding: opts?.padding,
    background: opts?.background,
    borderRadius: opts?.borderRadius,
  };
}

function createShape(
  position: { x: number; y: number; width: number; height: number },
  opts: { fill?: string; borderRadius?: number }
): ShapeElement {
  return {
    type: 'shape',
    id: nextId('sh'),
    position,
    shape: 'rounded-rect',
    fill: opts.fill,
    borderRadius: opts.borderRadius ?? 12,
  };
}

function createTable(
  position: { x: number; y: number; width: number; height: number },
  headers: string[],
  rows: string[][],
  theme: PresentationTheme
): TableElement {
  const columns = headers.map((h, i) => ({ key: `col-${i}`, header: h }));
  const rowData = rows.map((cells) => {
    const row: Record<string, string> = {};
    cells.forEach((cell, i) => {
      row[`col-${i}`] = cell;
    });
    return row;
  });

  return {
    type: 'table',
    id: nextId('tbl'),
    position,
    columns,
    rows: rowData,
    headerStyle: {
      background: theme.colors.primary,
      color: '#FFFFFF',
    },
    stripedRows: true,
  };
}

function createChart(
  position: { x: number; y: number; width: number; height: number },
  chartType: ChartElement['chartType'],
  data: ChartData
): ChartElement {
  return {
    type: 'chart',
    id: nextId('ch'),
    position,
    chartType,
    data,
    showLegend: true,
    showLabels: true,
  };
}

// ── Try to extract chart data from table ──

function tryTableToChart(
  headers: string[],
  rows: string[][]
): { chartType: ChartElement['chartType']; data: ChartData } | null {
  if (headers.length < 2 || rows.length < 2) return null;

  const numericColIndices = headers
    .slice(1)
    .map((_, i) => i + 1)
    .filter((colIdx) =>
      rows.every((row) => {
        const val = row[colIdx]?.replace(/[,%$€£¥원억만건명개]/g, '').replace(/,/g, '');
        return val !== undefined && !Number.isNaN(Number(val));
      })
    );

  if (numericColIndices.length === 0) return null;

  const labels = rows.map((row) => row[0] ?? '');
  const series = numericColIndices.map((colIdx, seriesIdx) => ({
    name: headers[colIdx],
    values: rows.map((row) => {
      const raw = row[colIdx]?.replace(/[,%$€£¥원억만건명개]/g, '').replace(/,/g, '') ?? '0';
      return Number(raw) || 0;
    }),
    color: CHART_PALETTE[seriesIdx % CHART_PALETTE.length],
  }));

  const chartType: ChartElement['chartType'] =
    rows.length <= 5 && numericColIndices.length === 1 ? 'bar' : 'bar';

  return { chartType, data: { labels, series } };
}

// ── Main Renderer ──

@Injectable()
export class PresentationRenderer implements OutputRenderer {
  readonly targetType = 'presentation' as const;

  async render(result: HandlerResult): Promise<HandlerResult> {
    elementCounter = 0;

    const slideHints = result.metadata?.slideHints as Record<string, SlideHints> | undefined;
    const sectionIds = result.metadata?.sectionIds;

    const presentation = this.buildPresentation(result, slideHints, sectionIds);

    return {
      type: 'data',
      content: {
        type: 'data',
        schema: 'editable-presentation',
        data: presentation as unknown as Record<string, unknown>,
      },
      metadata: {
        ...result.metadata,
        renderHint: {
          layout: 'fullscreen',
          downloadable: true,
          previewable: true,
        },
      },
    };
  }

  private buildPresentation(
    result: HandlerResult,
    slideHints?: Record<string, SlideHints>,
    sectionIds?: string[]
  ): EditablePresentation {
    const theme = THEMES.blue;
    const slides = this.contentToSlides(result, theme, slideHints, sectionIds);

    return {
      type: 'presentation',
      meta: {
        title: this.extractTitle(result),
        subtitle: undefined,
        author: undefined,
      },
      theme,
      slides,
    };
  }

  private contentToSlides(
    result: HandlerResult,
    theme: PresentationTheme,
    slideHints?: Record<string, SlideHints>,
    sectionIds?: string[]
  ): PresentationSlide[] {
    switch (result.content.type) {
      case 'document':
        return this.documentToSlides(
          result.content as DocumentContent,
          theme,
          slideHints,
          sectionIds
        );
      case 'text':
        return this.textToSlides(result.content as TextContent, theme);
      default:
        return this.fallbackSlides(result);
    }
  }

  // ── Document → Slides ──

  private documentToSlides(
    content: DocumentContent,
    theme: PresentationTheme,
    slideHints?: Record<string, SlideHints>,
    sectionIds?: string[]
  ): PresentationSlide[] {
    const slides: PresentationSlide[] = [];

    // Title slide with gradient background
    slides.push(this.buildTitleSlide(content.title, theme));

    // Table of contents (if 3+ sections)
    if (content.sections.length >= 3) {
      slides.push(this.buildTocSlide(content.sections, theme));
    }

    // Content slides
    for (let i = 0; i < content.sections.length; i++) {
      const section = content.sections[i];
      const sectionId = sectionIds?.[i];
      const hints = sectionId && slideHints ? slideHints[sectionId] : undefined;

      // Section header slide
      slides.push(
        this.buildSectionHeaderSlide(section.title, i + 1, content.sections.length, theme)
      );

      // Content slides from section body
      slides.push(...this.sectionContentToSlides(section, theme, hints));

      // Subsection slides
      if (section.subsections) {
        for (const sub of section.subsections) {
          slides.push(...this.sectionContentToSlides(sub, theme));
        }
      }
    }

    // Assign IDs
    return slides.map((slide, i) => ({ ...slide, id: `slide-${i}` }));
  }

  private buildTitleSlide(title: string, theme: PresentationTheme): PresentationSlide {
    // Decorative accent shape at top
    const decorShape = createShape(
      { x: 0, y: 0, width: 100, height: 3 },
      { fill: theme.colors.accent, borderRadius: 0 }
    );

    const titleBox = createTextBox(
      { x: 10, y: 28, width: 80, height: 25 },
      [{ runs: [{ text: title, bold: true, fontSize: 40, color: '#FFFFFF' }], align: 'center' }],
      { verticalAlign: 'middle' }
    );

    const subtitleBox = createTextBox({ x: 20, y: 58, width: 60, height: 10 }, [
      {
        runs: [
          {
            text: new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long' }),
            fontSize: 18,
            color: 'rgba(255,255,255,0.7)',
          },
        ],
        align: 'center',
      },
    ]);

    return {
      id: '',
      layout: 'title',
      background: titleBackground(theme),
      elements: [decorShape, titleBox, subtitleBox],
    };
  }

  private buildTocSlide(sections: DocumentSection[], theme: PresentationTheme): PresentationSlide {
    const titleBox = createTextBox({ x: 8, y: 5, width: 84, height: 12 }, [
      { runs: [{ text: '목차', bold: true, fontSize: 28, color: theme.colors.text }] },
    ]);

    const items: RichTextParagraph[] = sections.map((s, i) => ({
      runs: [
        {
          text: `${String(i + 1).padStart(2, '0')}  `,
          bold: true,
          fontSize: 16,
          color: theme.colors.primary,
        },
        { text: s.title, fontSize: 16, color: theme.colors.text },
      ],
      lineHeight: 2.0,
    }));

    const listBox = createTextBox({ x: 12, y: 20, width: 76, height: 65 }, items, {
      verticalAlign: 'top',
    });

    // Left accent bar
    const accentBar = createShape(
      { x: 8, y: 20, width: 0.5, height: 65 },
      { fill: theme.colors.primary, borderRadius: 4 }
    );

    return {
      id: '',
      layout: 'title-content',
      background: { type: 'solid', color: theme.colors.background },
      elements: [titleBox, accentBar, listBox],
    };
  }

  private buildSectionHeaderSlide(
    title: string,
    index: number,
    total: number,
    theme: PresentationTheme
  ): PresentationSlide {
    const numberBox = createTextBox({ x: 8, y: 25, width: 20, height: 20 }, [
      {
        runs: [
          {
            text: String(index).padStart(2, '0'),
            bold: true,
            fontSize: 48,
            color: theme.colors.primary,
          },
        ],
      },
    ]);

    const titleBox = createTextBox({ x: 8, y: 45, width: 84, height: 20 }, [
      { runs: [{ text: title, bold: true, fontSize: 32, color: theme.colors.text }] },
    ]);

    const progressWidth = Math.round((index / total) * 84);
    const progressBg = createShape(
      { x: 8, y: 82, width: 84, height: 1 },
      { fill: theme.colors.surface, borderRadius: 2 }
    );
    const progressFill = createShape(
      { x: 8, y: 82, width: progressWidth, height: 1 },
      { fill: theme.colors.primary, borderRadius: 2 }
    );

    return {
      id: '',
      layout: 'section-header',
      background: sectionHeaderBackground(theme),
      elements: [numberBox, titleBox, progressBg, progressFill],
    };
  }

  // ── Section Content → Multiple Slides ──

  private sectionContentToSlides(
    section: DocumentSection,
    theme: PresentationTheme,
    hints?: SlideHints
  ): PresentationSlide[] {
    // If hints specify a specialized layout, generate a dedicated slide first
    const hintSlides = hints ? this.buildHintSlides(section.title, hints, theme) : [];

    const blocks = parseMarkdownBlocks(section.content);
    const slides: PresentationSlide[] = [...hintSlides];
    let currentElements: SlideElement[] = [];
    let currentY = 20;

    const flushSlide = (heading?: string) => {
      if (currentElements.length === 0) return;

      const slideElements: SlideElement[] = [];

      // Add heading if present
      if (heading) {
        slideElements.push(
          createTextBox({ x: 8, y: 5, width: 84, height: 12 }, [
            { runs: [{ text: heading, bold: true, fontSize: 24, color: theme.colors.text }] },
          ])
        );
      }

      slideElements.push(...currentElements);

      slides.push({
        id: '',
        layout: 'title-content',
        background: { type: 'solid', color: theme.colors.background },
        elements: slideElements,
      });

      currentElements = [];
      currentY = 20;
    };

    let currentHeading = section.title;

    for (const block of blocks) {
      // New heading starts a new slide
      if (block.type === 'heading' && currentElements.length > 0) {
        flushSlide(currentHeading);
        currentHeading = block.text ?? section.title;
        continue;
      }

      if (block.type === 'heading') {
        currentHeading = block.text ?? section.title;
        continue;
      }

      // Check if we need a new slide (content exceeds space)
      if (currentY > 80) {
        flushSlide(currentHeading);
      }

      switch (block.type) {
        case 'paragraph': {
          const runs = parseInlineRuns(block.text ?? '');
          const height = Math.min(Math.ceil((block.text?.length ?? 0) / 80) * 8, 35);
          currentElements.push(
            createTextBox({ x: 8, y: currentY, width: 84, height }, [
              {
                runs: runs.map((r) => ({
                  ...r,
                  fontSize: r.fontSize ?? 16,
                  color: r.color ?? theme.colors.text,
                })),
                lineHeight: 1.6,
              },
            ])
          );
          currentY += height + 3;
          break;
        }

        case 'list': {
          const items = block.items ?? [];
          const listHeight = Math.min(items.length * 7, 50);
          const paragraphs: RichTextParagraph[] = items.map((item, idx) => ({
            runs: [
              {
                text: block.ordered ? `${idx + 1}. ` : '• ',
                bold: true,
                fontSize: 15,
                color: theme.colors.primary,
              },
              ...parseInlineRuns(item).map((r) => ({
                ...r,
                fontSize: r.fontSize ?? 15,
                color: r.color ?? theme.colors.text,
              })),
            ],
            lineHeight: 1.8,
          }));

          currentElements.push(
            createTextBox({ x: 10, y: currentY, width: 80, height: listHeight }, paragraphs)
          );
          currentY += listHeight + 3;
          break;
        }

        case 'table': {
          const headers = block.headers ?? [];
          const rows = block.rows ?? [];
          const tableHeight = Math.min((rows.length + 1) * 7, 45);

          // Add table element
          currentElements.push(
            createTable({ x: 6, y: currentY, width: 88, height: tableHeight }, headers, rows, theme)
          );
          currentY += tableHeight + 3;

          // Try to also create a chart from table data (skip if hints already provided a chart)
          if (!hints?.chartData) {
            const chartInfo = tryTableToChart(headers, rows);
            if (chartInfo && rows.length >= 2) {
              flushSlide(currentHeading);

              const chartTitleBox = createTextBox({ x: 8, y: 5, width: 84, height: 10 }, [
                {
                  runs: [
                    { text: currentHeading, bold: true, fontSize: 24, color: theme.colors.text },
                  ],
                },
              ]);

              currentElements.push(chartTitleBox);
              currentElements.push(
                createChart(
                  { x: 8, y: 18, width: 84, height: 65 },
                  chartInfo.chartType,
                  chartInfo.data
                )
              );
              currentY = 88;
            }
          }
          break;
        }

        case 'number-stat': {
          // Stat card with background (skip if hints already provided keyStats)
          if (hints?.keyStats) break;

          const cardBg = createShape(
            { x: currentElements.length > 0 ? 50 : 8, y: currentY, width: 40, height: 22 },
            { fill: theme.colors.surface, borderRadius: 12 }
          );
          const valueBox = createTextBox(
            { x: currentElements.length > 0 ? 52 : 10, y: currentY + 2, width: 36, height: 12 },
            [
              {
                runs: [
                  {
                    text: block.value ?? '',
                    bold: true,
                    fontSize: 28,
                    color: theme.colors.primary,
                  },
                ],
                align: 'center',
              },
            ],
            { verticalAlign: 'middle' }
          );
          const labelBox = createTextBox(
            { x: currentElements.length > 0 ? 52 : 10, y: currentY + 14, width: 36, height: 6 },
            [
              {
                runs: [{ text: block.label ?? '', fontSize: 13, color: theme.colors.textLight }],
                align: 'center',
              },
            ]
          );
          currentElements.push(cardBg, valueBox, labelBox);
          currentY += 25;
          break;
        }

        case 'image': {
          currentElements.push({
            type: 'image',
            id: nextId('img'),
            position: { x: 15, y: currentY, width: 70, height: 45 },
            src: block.src ?? '',
            alt: block.alt ?? '',
            objectFit: 'contain',
            borderRadius: 8,
          });
          currentY += 48;
          break;
        }
      }
    }

    flushSlide(currentHeading);
    return slides;
  }

  // ── SlideHints → Dedicated Slides ──

  private buildHintSlides(
    title: string,
    hints: SlideHints,
    theme: PresentationTheme
  ): PresentationSlide[] {
    const slides: PresentationSlide[] = [];

    // Chart slide from hints
    if (hints.chartData) {
      const titleBox = createTextBox({ x: 8, y: 5, width: 84, height: 10 }, [
        { runs: [{ text: title, bold: true, fontSize: 24, color: theme.colors.text }] },
      ]);

      const seriesWithColors = hints.chartData.series.map((s, i) => ({
        ...s,
        color: s.color ?? CHART_PALETTE[i % CHART_PALETTE.length],
      }));

      const chart = createChart({ x: 8, y: 18, width: 84, height: 65 }, hints.chartData.chartType, {
        labels: hints.chartData.labels,
        series: seriesWithColors,
      });

      slides.push({
        id: '',
        layout: 'title-content',
        background: { type: 'solid', color: theme.colors.background },
        elements: [titleBox, chart],
      });
    }

    // Stats slide from hints
    if (hints.keyStats && hints.keyStats.length > 0) {
      const titleBox = createTextBox({ x: 8, y: 5, width: 84, height: 12 }, [
        { runs: [{ text: title, bold: true, fontSize: 24, color: theme.colors.text }] },
      ]);

      const stats = hints.keyStats;
      const cardWidth = Math.min(Math.floor(80 / stats.length), 25);
      const totalWidth = cardWidth * stats.length + (stats.length - 1) * 3;
      const startX = (100 - totalWidth) / 2;

      const statElements: SlideElement[] = stats.flatMap((stat, i) => {
        const x = startX + i * (cardWidth + 3);
        const bg = createShape(
          { x, y: 30, width: cardWidth, height: 35 },
          { fill: theme.colors.surface, borderRadius: 16 }
        );
        const value = createTextBox(
          { x: x + 2, y: 34, width: cardWidth - 4, height: 16 },
          [
            {
              runs: [{ text: stat.value, bold: true, fontSize: 32, color: theme.colors.primary }],
              align: 'center',
            },
          ],
          { verticalAlign: 'middle' }
        );
        const label = createTextBox({ x: x + 2, y: 52, width: cardWidth - 4, height: 10 }, [
          {
            runs: [{ text: stat.label, fontSize: 14, color: theme.colors.textLight }],
            align: 'center',
          },
        ]);
        return [bg, value, label];
      });

      slides.push({
        id: '',
        layout: 'title-content',
        background: accentBackground(theme),
        elements: [titleBox, ...statElements],
      });
    }

    // Image slide from hints
    if (hints.imageQuery) {
      const titleBox = createTextBox({ x: 8, y: 5, width: 50, height: 12 }, [
        { runs: [{ text: title, bold: true, fontSize: 24, color: theme.colors.text }] },
      ]);

      const imageElement: SlideElement = {
        type: 'image',
        id: nextId('img'),
        position: { x: 50, y: 5, width: 45, height: 85 },
        src: '',
        alt: hints.imageQuery,
        objectFit: 'cover' as const,
        borderRadius: 12,
        placeholder: hints.imageQuery,
      };

      slides.push({
        id: '',
        layout: 'title-content',
        background: { type: 'solid', color: theme.colors.background },
        elements: [titleBox, imageElement],
      });
    }

    return slides;
  }

  // ── Text → Slides ──

  private textToSlides(content: TextContent, theme: PresentationTheme): PresentationSlide[] {
    const title = this.extractFirstLine(content.text);
    const slides: PresentationSlide[] = [];

    slides.push(this.buildTitleSlide(title, theme));

    // Create a temporary section to reuse section logic
    const tempSection: DocumentSection = {
      title,
      content: content.text,
    };

    slides.push(...this.sectionContentToSlides(tempSection, theme));

    return slides.map((slide, i) => ({ ...slide, id: `slide-${i}` }));
  }

  private fallbackSlides(result: HandlerResult): PresentationSlide[] {
    const text = JSON.stringify(result.content, null, 2);
    return [
      {
        id: 'slide-0',
        layout: 'blank',
        elements: [
          createTextBox({ x: 5, y: 5, width: 90, height: 90 }, [
            { runs: [{ text, fontSize: 12 }] },
          ]),
        ],
      },
    ];
  }

  private extractTitle(result: HandlerResult): string {
    if (result.content.type === 'document') {
      return (result.content as DocumentContent).title;
    }
    if (result.content.type === 'text') {
      return this.extractFirstLine((result.content as TextContent).text);
    }
    return 'Untitled Presentation';
  }

  private extractFirstLine(text: string): string {
    const first = text.split('\n').find((l) => l.trim().length > 0) ?? 'Untitled';
    return first.replace(/^#+\s*/, '').slice(0, 100);
  }
}
