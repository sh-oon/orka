import { Injectable } from '@nestjs/common';
import type {
  DocumentNode,
  EditableDocument,
  InlineNode,
  ListItemNode,
  StyledDocumentTarget,
} from '@orka/types';
import type { DocumentContent, DocumentSection, HandlerResult, TextContent } from '../../types';
import type { OutputRenderer } from '../renderer.interface';

const DEFAULT_THEME: EditableDocument['theme'] = {
  colors: {
    primary: '#2563EB',
    secondary: '#7C3AED',
    text: '#0F172A',
    textLight: '#64748B',
    background: '#FFFFFF',
    border: '#E2E8F0',
  },
  fonts: {
    heading: 'Pretendard',
    body: 'Pretendard',
    code: 'JetBrains Mono',
  },
  pageSize: 'A4',
  orientation: 'portrait',
};

@Injectable()
export class StyledDocumentRenderer implements OutputRenderer {
  readonly targetType = 'styled-document' as const;

  async render(result: HandlerResult): Promise<HandlerResult> {
    const target = result.renderAs as StyledDocumentTarget;

    const document = this.buildDocument(result, target);

    return {
      type: 'data',
      content: {
        type: 'data',
        schema: 'editable-document',
        data: document as unknown as Record<string, unknown>,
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

  private buildDocument(result: HandlerResult, target: StyledDocumentTarget): EditableDocument {
    const content = this.contentToNodes(result);

    return {
      type: 'document',
      meta: {
        title: this.extractTitle(result),
        toc: target.toc ?? false,
      },
      theme: {
        ...DEFAULT_THEME,
        orientation: DEFAULT_THEME.orientation,
        pageSize: DEFAULT_THEME.pageSize,
      },
      content,
    };
  }

  private contentToNodes(result: HandlerResult): DocumentNode[] {
    switch (result.content.type) {
      case 'document':
        return this.documentContentToNodes(result.content as DocumentContent);
      case 'text':
        return this.textContentToNodes(result.content as TextContent);
      default:
        return this.fallbackNodes(result);
    }
  }

  private documentContentToNodes(content: DocumentContent): DocumentNode[] {
    const nodes: DocumentNode[] = [
      {
        type: 'heading',
        attrs: { level: 1 },
        content: [{ type: 'text', text: content.title }],
      },
    ];

    for (const section of content.sections) {
      nodes.push(...this.sectionToNodes(section, 2));
    }

    return nodes;
  }

  private sectionToNodes(section: DocumentSection, level: number): DocumentNode[] {
    const clampedLevel = Math.min(level, 6) as 1 | 2 | 3 | 4 | 5 | 6;
    const nodes: DocumentNode[] = [
      {
        type: 'heading',
        attrs: { level: clampedLevel },
        content: [{ type: 'text', text: section.title }],
      },
      ...this.markdownToNodes(section.content),
    ];

    if (section.subsections) {
      for (const sub of section.subsections) {
        nodes.push(...this.sectionToNodes(sub, level + 1));
      }
    }

    return nodes;
  }

  private textContentToNodes(content: TextContent): DocumentNode[] {
    if (content.format === 'markdown' || !content.format) {
      return this.markdownToNodes(content.text);
    }
    return [
      {
        type: 'paragraph',
        content: [{ type: 'text', text: content.text }],
      },
    ];
  }

  private markdownToNodes(text: string): DocumentNode[] {
    const nodes: DocumentNode[] = [];
    const lines = text.split('\n');
    let i = 0;

    while (i < lines.length) {
      const line = lines[i];

      // 빈 줄 스킵
      if (!line.trim()) {
        i++;
        continue;
      }

      // 헤딩
      const headingMatch = line.match(/^(#{1,6})\s+(.+)/);
      if (headingMatch) {
        const level = headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6;
        nodes.push({
          type: 'heading',
          attrs: { level },
          content: this.parseInlineMarkdown(headingMatch[2]),
        });
        i++;
        continue;
      }

      // 수평선
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
        nodes.push({ type: 'horizontal-rule' });
        i++;
        continue;
      }

      // 순서 없는 리스트
      if (/^\s*[-*+]\s/.test(line)) {
        const items: ListItemNode[] = [];
        while (i < lines.length && /^\s*[-*+]\s/.test(lines[i])) {
          items.push({
            content: this.parseInlineMarkdown(lines[i].replace(/^\s*[-*+]\s/, '')),
          });
          i++;
        }
        nodes.push({ type: 'bullet-list', items });
        continue;
      }

      // 순서 있는 리스트
      if (/^\s*\d+\.\s/.test(line)) {
        const items: ListItemNode[] = [];
        while (i < lines.length && /^\s*\d+\.\s/.test(lines[i])) {
          items.push({
            content: this.parseInlineMarkdown(lines[i].replace(/^\s*\d+\.\s/, '')),
          });
          i++;
        }
        nodes.push({ type: 'ordered-list', items });
        continue;
      }

      // 코드 블록
      if (line.startsWith('```')) {
        const language = line.slice(3).trim() || undefined;
        const codeLines: string[] = [];
        i++;
        while (i < lines.length && !lines[i].startsWith('```')) {
          codeLines.push(lines[i]);
          i++;
        }
        nodes.push({
          type: 'code-block',
          attrs: { language },
          code: codeLines.join('\n'),
        });
        i++; // skip closing ```
        continue;
      }

      // 인용
      if (line.startsWith('>')) {
        const quoteLines: string[] = [];
        while (i < lines.length && lines[i].startsWith('>')) {
          quoteLines.push(lines[i].replace(/^>\s?/, ''));
          i++;
        }
        nodes.push({
          type: 'blockquote',
          content: this.markdownToNodes(quoteLines.join('\n')),
        });
        continue;
      }

      // 일반 단락
      nodes.push({
        type: 'paragraph',
        content: this.parseInlineMarkdown(line),
      });
      i++;
    }

    return nodes;
  }

  private parseInlineMarkdown(text: string): InlineNode[] {
    const nodes: InlineNode[] = [];
    const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`(.+?)`|\[(.+?)\]\((.+?)\))/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null = regex.exec(text);

    while (match !== null) {
      if (match.index > lastIndex) {
        nodes.push({ type: 'text', text: text.slice(lastIndex, match.index) });
      }

      if (match[2]) {
        nodes.push({ type: 'text', text: match[2], marks: [{ type: 'bold' }] });
      } else if (match[3]) {
        nodes.push({ type: 'text', text: match[3], marks: [{ type: 'italic' }] });
      } else if (match[4]) {
        nodes.push({ type: 'text', text: match[4], marks: [{ type: 'code' }] });
      } else if (match[5] && match[6]) {
        nodes.push({
          type: 'text',
          text: match[5],
          marks: [{ type: 'link', attrs: { href: match[6] } }],
        });
      }

      lastIndex = match.index + match[0].length;
      match = regex.exec(text);
    }

    if (lastIndex < text.length) {
      nodes.push({ type: 'text', text: text.slice(lastIndex) });
    }

    if (nodes.length === 0) {
      nodes.push({ type: 'text', text });
    }

    return nodes;
  }

  private fallbackNodes(result: HandlerResult): DocumentNode[] {
    return [
      {
        type: 'code-block',
        attrs: { language: 'json' },
        code: JSON.stringify(result.content, null, 2),
      },
    ];
  }

  private extractTitle(result: HandlerResult): string {
    if (result.content.type === 'document') {
      return (result.content as DocumentContent).title;
    }
    if (result.content.type === 'text') {
      const first = (result.content as TextContent).text.split('\n').find((l) => l.trim());
      return (first ?? 'Untitled').replace(/^#+\s*/, '').slice(0, 100);
    }
    return 'Untitled Document';
  }
}
