import { useMemo } from 'react';
import type { DocumentNode, EditableDocument, InlineMark, InlineNode } from '@orka/types';
import { Flex, Text } from '@orka/ui';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import Placeholder from '@tiptap/extension-placeholder';
import { Table } from '@tiptap/extension-table';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TableRow from '@tiptap/extension-table-row';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Underline from '@tiptap/extension-underline';
import type { Editor, JSONContent } from '@tiptap/react';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  Heading1,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  Quote,
  Redo,
  Strikethrough,
  Table as TableIcon,
  Underline as UnderlineIcon,
  Undo,
} from 'lucide-react';

interface DocumentEditorProps {
  document: EditableDocument;
  onChange?: (document: EditableDocument) => void;
  readOnly?: boolean;
}

// ── EditableDocument → Tiptap JSONContent 변환 ──

function documentToTiptap(doc: EditableDocument): JSONContent {
  return {
    type: 'doc',
    content: doc.content.map(nodeToTiptap),
  };
}

function nodeToTiptap(node: DocumentNode): JSONContent {
  switch (node.type) {
    case 'heading':
      return {
        type: 'heading',
        attrs: { level: node.attrs.level },
        content: node.content.map(inlineToTiptap),
      };
    case 'paragraph':
      return {
        type: 'paragraph',
        attrs: node.attrs ? { textAlign: node.attrs.align } : undefined,
        content: node.content.map(inlineToTiptap),
      };
    case 'bullet-list':
      return {
        type: 'bulletList',
        content: node.items.map((item) => ({
          type: 'listItem',
          content: [
            { type: 'paragraph', content: item.content.map(inlineToTiptap) },
            ...(item.children ? [nodeToTiptap(item.children)] : []),
          ],
        })),
      };
    case 'ordered-list':
      return {
        type: 'orderedList',
        attrs: node.attrs?.start ? { start: node.attrs.start } : undefined,
        content: node.items.map((item) => ({
          type: 'listItem',
          content: [
            { type: 'paragraph', content: item.content.map(inlineToTiptap) },
            ...(item.children ? [nodeToTiptap(item.children)] : []),
          ],
        })),
      };
    case 'blockquote':
      return {
        type: 'blockquote',
        content: node.content.map(nodeToTiptap),
      };
    case 'code-block':
      return {
        type: 'codeBlock',
        attrs: { language: node.attrs?.language },
        content: [{ type: 'text', text: node.code }],
      };
    case 'horizontal-rule':
      return { type: 'horizontalRule' };
    case 'image':
      return {
        type: 'image',
        attrs: {
          src: node.attrs.src,
          alt: node.attrs.alt,
          title: node.attrs.caption,
        },
      };
    case 'table':
      return {
        type: 'table',
        content: node.rows.map((row) => ({
          type: 'tableRow',
          content: row.cells.map((cell) => ({
            type: cell.attrs?.header ? 'tableHeader' : 'tableCell',
            attrs: {
              colspan: cell.attrs?.colspan ?? 1,
              rowspan: cell.attrs?.rowspan ?? 1,
            },
            content: [{ type: 'paragraph', content: cell.content.map(inlineToTiptap) }],
          })),
        })),
      };
    case 'callout':
      return {
        type: 'blockquote',
        content: [
          {
            type: 'paragraph',
            content: node.content.map(inlineToTiptap),
          },
        ],
      };
    case 'page-break':
      return { type: 'horizontalRule' };
    default:
      return { type: 'paragraph', content: [] };
  }
}

interface TiptapMark {
  type: string;
  attrs?: Record<string, unknown>;
}

function inlineToTiptap(inline: InlineNode): JSONContent {
  if (inline.type === 'hard-break') {
    return { type: 'hardBreak' };
  }

  const marks = inline.marks?.map(markToTiptap).filter((m): m is TiptapMark => m !== null);

  return {
    type: 'text' as const,
    text: inline.text,
    marks: marks?.length ? marks : undefined,
  };
}

function markToTiptap(mark: InlineMark): TiptapMark | null {
  switch (mark.type) {
    case 'bold':
      return { type: 'bold' };
    case 'italic':
      return { type: 'italic' };
    case 'underline':
      return { type: 'underline' };
    case 'strikethrough':
      return { type: 'strike' };
    case 'code':
      return { type: 'code' };
    case 'link':
      return { type: 'link', attrs: { href: mark.attrs.href } };
    case 'highlight':
      return { type: 'highlight', attrs: { color: mark.attrs.color } };
    case 'text-style':
      return mark.attrs?.color ? { type: 'textStyle', attrs: { color: mark.attrs.color } } : null;
    default:
      return null;
  }
}

// ── Toolbar ──

interface ToolbarButtonProps {
  icon: React.ReactNode;
  isActive?: boolean;
  onClick: () => void;
  title: string;
}

function ToolbarButton({ icon, isActive, onClick, title }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`rounded-lg p-1.5 transition-colors ${
        isActive
          ? 'bg-primary/10 text-primary'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground'
      }`}
      data-test-id={`toolbar-${title.toLowerCase().replace(/\s+/g, '-')}`}
    >
      {icon}
    </button>
  );
}

function ToolbarDivider() {
  return <div className="mx-1 h-6 w-px bg-border" />;
}

function DocumentToolbar({ editor }: { editor: Editor }) {
  const iconSize = 16;

  return (
    <Flex
      align="center"
      gap={1}
      className="flex-wrap border-b border-border bg-surface px-3 py-2"
      data-test-id="document-toolbar"
    >
      <ToolbarButton
        icon={<Undo size={iconSize} />}
        onClick={() => editor.chain().focus().undo().run()}
        title="Undo"
      />
      <ToolbarButton
        icon={<Redo size={iconSize} />}
        onClick={() => editor.chain().focus().redo().run()}
        title="Redo"
      />

      <ToolbarDivider />

      <ToolbarButton
        icon={<Heading1 size={iconSize} />}
        isActive={editor.isActive('heading', { level: 1 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        title="Heading 1"
      />
      <ToolbarButton
        icon={<Heading2 size={iconSize} />}
        isActive={editor.isActive('heading', { level: 2 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        title="Heading 2"
      />
      <ToolbarButton
        icon={<Heading3 size={iconSize} />}
        isActive={editor.isActive('heading', { level: 3 })}
        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        title="Heading 3"
      />

      <ToolbarDivider />

      <ToolbarButton
        icon={<Bold size={iconSize} />}
        isActive={editor.isActive('bold')}
        onClick={() => editor.chain().focus().toggleBold().run()}
        title="Bold"
      />
      <ToolbarButton
        icon={<Italic size={iconSize} />}
        isActive={editor.isActive('italic')}
        onClick={() => editor.chain().focus().toggleItalic().run()}
        title="Italic"
      />
      <ToolbarButton
        icon={<UnderlineIcon size={iconSize} />}
        isActive={editor.isActive('underline')}
        onClick={() => editor.chain().focus().toggleUnderline().run()}
        title="Underline"
      />
      <ToolbarButton
        icon={<Strikethrough size={iconSize} />}
        isActive={editor.isActive('strike')}
        onClick={() => editor.chain().focus().toggleStrike().run()}
        title="Strikethrough"
      />

      <ToolbarDivider />

      <ToolbarButton
        icon={<AlignLeft size={iconSize} />}
        isActive={editor.isActive({ textAlign: 'left' })}
        onClick={() => editor.chain().focus().setTextAlign('left').run()}
        title="Align left"
      />
      <ToolbarButton
        icon={<AlignCenter size={iconSize} />}
        isActive={editor.isActive({ textAlign: 'center' })}
        onClick={() => editor.chain().focus().setTextAlign('center').run()}
        title="Align center"
      />
      <ToolbarButton
        icon={<AlignRight size={iconSize} />}
        isActive={editor.isActive({ textAlign: 'right' })}
        onClick={() => editor.chain().focus().setTextAlign('right').run()}
        title="Align right"
      />

      <ToolbarDivider />

      <ToolbarButton
        icon={<List size={iconSize} />}
        isActive={editor.isActive('bulletList')}
        onClick={() => editor.chain().focus().toggleBulletList().run()}
        title="Bullet list"
      />
      <ToolbarButton
        icon={<ListOrdered size={iconSize} />}
        isActive={editor.isActive('orderedList')}
        onClick={() => editor.chain().focus().toggleOrderedList().run()}
        title="Ordered list"
      />

      <ToolbarDivider />

      <ToolbarButton
        icon={<Quote size={iconSize} />}
        isActive={editor.isActive('blockquote')}
        onClick={() => editor.chain().focus().toggleBlockquote().run()}
        title="Blockquote"
      />
      <ToolbarButton
        icon={<Code size={iconSize} />}
        isActive={editor.isActive('codeBlock')}
        onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        title="Code block"
      />
      <ToolbarButton
        icon={<Minus size={iconSize} />}
        onClick={() => editor.chain().focus().setHorizontalRule().run()}
        title="Horizontal rule"
      />
      <ToolbarButton
        icon={<LinkIcon size={iconSize} />}
        isActive={editor.isActive('link')}
        onClick={() => {
          const url = window.prompt('URL을 입력하세요');
          if (url) {
            editor.chain().focus().setLink({ href: url }).run();
          }
        }}
        title="Link"
      />
      <ToolbarButton
        icon={<TableIcon size={iconSize} />}
        onClick={() =>
          editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
        }
        title="Table"
      />
    </Flex>
  );
}

// ── Main Editor ──

export function DocumentEditor({
  document,
  onChange: _onChange,
  readOnly = false,
}: DocumentEditorProps) {
  const tiptapContent = useMemo(() => documentToTiptap(document), [document]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
      }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Highlight.configure({ multicolor: true }),
      Link.configure({ openOnClick: false }),
      TextStyle,
      Color,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      Placeholder.configure({ placeholder: '내용을 입력하세요...' }),
    ],
    content: tiptapContent,
    editable: !readOnly,
  });

  if (!editor) return null;

  return (
    <Flex
      direction="column"
      className="h-full overflow-hidden rounded-xl border border-border bg-background"
      data-test-id="document-editor"
    >
      {!readOnly && <DocumentToolbar editor={editor} />}

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[800px] px-8 py-6">
          {document.meta.title && (
            <Text
              as="h1"
              typography="title-xl-bold"
              className="mb-6 text-foreground"
            >
              {document.meta.title}
            </Text>
          )}
          <EditorContent
            editor={editor}
            className="prose prose-sm dark:prose-invert max-w-none focus:outline-none [&_.ProseMirror]:min-h-[300px] [&_.ProseMirror]:outline-none"
          />
        </div>
      </div>
    </Flex>
  );
}
