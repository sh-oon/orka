import { Injectable } from '@nestjs/common';
import type {
  DocumentNode,
  EditableDocument,
  InlineMark,
  InlineNode,
  ListItemNode,
} from '@orka/types';
import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';

const HEADING_MAP: Record<number, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = {
  1: HeadingLevel.HEADING_1,
  2: HeadingLevel.HEADING_2,
  3: HeadingLevel.HEADING_3,
  4: HeadingLevel.HEADING_4,
  5: HeadingLevel.HEADING_5,
  6: HeadingLevel.HEADING_6,
};

const ALIGN_MAP: Record<string, (typeof AlignmentType)[keyof typeof AlignmentType]> = {
  left: AlignmentType.LEFT,
  center: AlignmentType.CENTER,
  right: AlignmentType.RIGHT,
  justify: AlignmentType.JUSTIFIED,
};

@Injectable()
export class DocumentConverter {
  async convert(doc: EditableDocument): Promise<Buffer> {
    const children = doc.content.flatMap((node) => this.nodeToDocx(node, doc.theme));

    const document = new Document({
      title: doc.meta.title,
      creator: doc.meta.author ?? 'Orka',
      styles: {
        default: {
          document: {
            run: {
              font: doc.theme.fonts.body,
              size: 24, // 12pt
              color: doc.theme.colors.text.replace('#', ''),
            },
          },
          heading1: {
            run: {
              font: doc.theme.fonts.heading,
              size: 48, // 24pt
              bold: true,
              color: doc.theme.colors.text.replace('#', ''),
            },
          },
          heading2: {
            run: {
              font: doc.theme.fonts.heading,
              size: 36, // 18pt
              bold: true,
              color: doc.theme.colors.text.replace('#', ''),
            },
          },
          heading3: {
            run: {
              font: doc.theme.fonts.heading,
              size: 28, // 14pt
              bold: true,
              color: doc.theme.colors.text.replace('#', ''),
            },
          },
        },
      },
      sections: [{ children }],
    });

    return Buffer.from(await Packer.toBuffer(document));
  }

  private nodeToDocx(node: DocumentNode, theme: EditableDocument['theme']): (Paragraph | Table)[] {
    switch (node.type) {
      case 'heading':
        return [
          new Paragraph({
            heading: HEADING_MAP[node.attrs.level] ?? HeadingLevel.HEADING_1,
            children: node.content.flatMap((inline) => this.inlineToRuns(inline)),
          }),
        ];

      case 'paragraph':
        return [
          new Paragraph({
            alignment: node.attrs?.align ? ALIGN_MAP[node.attrs.align] : undefined,
            children: node.content.flatMap((inline) => this.inlineToRuns(inline)),
          }),
        ];

      case 'bullet-list':
        return node.items.flatMap((item, _i) => this.listItemToDocx(item, 'bullet', 0));

      case 'ordered-list':
        return node.items.flatMap((item, _i) => this.listItemToDocx(item, 'number', 0));

      case 'blockquote':
        return node.content.flatMap((child) =>
          this.nodeToDocx(child, theme).map(
            (p) =>
              new Paragraph({
                indent: { left: 720 }, // 0.5"
                border: {
                  left: { style: BorderStyle.SINGLE, size: 6, color: 'CCCCCC' },
                },
                children:
                  p instanceof Paragraph
                    ? ((p as unknown as { options: { children: TextRun[] } }).options?.children ??
                      [])
                    : [],
              })
          )
        );

      case 'code-block':
        return [
          new Paragraph({
            children: [
              new TextRun({
                text: node.code,
                font: theme.fonts.code,
                size: 20, // 10pt
                color: '1E293B',
              }),
            ],
            shading: { fill: 'F1F5F9' },
          }),
        ];

      case 'horizontal-rule':
        return [
          new Paragraph({
            border: {
              bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E2E8F0' },
            },
          }),
        ];

      case 'page-break':
        return [new Paragraph({ pageBreakBefore: true })];

      case 'image':
        // Images require binary data; use placeholder text for URL-based images
        return [
          new Paragraph({
            children: [
              new TextRun({
                text: `[Image: ${node.attrs.alt ?? node.attrs.src}]`,
                italics: true,
                color: '94A3B8',
              }),
            ],
          }),
        ];

      case 'table':
        return [this.tableToDocx(node)];

      case 'callout':
        return [
          new Paragraph({
            indent: { left: 360 },
            shading: { fill: 'F0F9FF' },
            children: node.content.flatMap((inline) => this.inlineToRuns(inline)),
          }),
        ];

      default:
        return [];
    }
  }

  private listItemToDocx(
    item: ListItemNode,
    bulletType: 'bullet' | 'number',
    level: number
  ): Paragraph[] {
    const paragraphs: Paragraph[] = [
      new Paragraph({
        bullet: bulletType === 'bullet' ? { level } : undefined,
        numbering: bulletType === 'number' ? { reference: 'default-numbering', level } : undefined,
        children: item.content.flatMap((inline) => this.inlineToRuns(inline)),
      }),
    ];

    if (item.children) {
      const childType = item.children.type === 'bullet-list' ? 'bullet' : 'number';
      const childItems = item.children.items ?? [];
      for (const child of childItems) {
        paragraphs.push(...this.listItemToDocx(child, childType, level + 1));
      }
    }

    return paragraphs;
  }

  private tableToDocx(node: Extract<DocumentNode, { type: 'table' }>): Table {
    const rows = node.rows.map(
      (row) =>
        new TableRow({
          children: row.cells.map(
            (cell) =>
              new TableCell({
                columnSpan: cell.attrs?.colspan,
                rowSpan: cell.attrs?.rowspan,
                shading: cell.attrs?.background
                  ? { fill: cell.attrs.background.replace('#', '') }
                  : undefined,
                children: [
                  new Paragraph({
                    alignment: cell.attrs?.align ? ALIGN_MAP[cell.attrs.align] : undefined,
                    children: cell.content.flatMap((inline) => this.inlineToRuns(inline)),
                  }),
                ],
              })
          ),
        })
    );

    return new Table({
      rows,
      width: { size: 100, type: WidthType.PERCENTAGE },
    });
  }

  private inlineToRuns(inline: InlineNode): (TextRun | ExternalHyperlink)[] {
    if (inline.type === 'hard-break') {
      return [new TextRun({ break: 1 })];
    }

    const marks = inline.marks ?? [];
    const isBold = marks.some((m) => m.type === 'bold');
    const isItalic = marks.some((m) => m.type === 'italic');
    const isUnderline = marks.some((m) => m.type === 'underline');
    const isStrike = marks.some((m) => m.type === 'strikethrough');
    const isCode = marks.some((m) => m.type === 'code');
    const linkMark = marks.find(
      (m): m is Extract<InlineMark, { type: 'link' }> => m.type === 'link'
    );
    const colorMark = marks.find(
      (m): m is Extract<InlineMark, { type: 'text-style' }> => m.type === 'text-style'
    );

    const runOptions = {
      text: inline.text,
      bold: isBold || undefined,
      italics: isItalic || undefined,
      underline: isUnderline ? {} : undefined,
      strike: isStrike || undefined,
      font: isCode ? 'JetBrains Mono' : undefined,
      size: isCode ? 20 : undefined,
      color: colorMark?.attrs?.color?.replace('#', '') ?? undefined,
    };

    if (linkMark) {
      return [
        new ExternalHyperlink({
          link: linkMark.attrs.href,
          children: [
            new TextRun({
              ...runOptions,
              style: 'Hyperlink',
            }),
          ],
        }),
      ];
    }

    return [new TextRun(runOptions)];
  }
}
