'use client';

import { cn } from '@orka/utils';
import type { Components } from 'react-markdown';
import Markdown from 'react-markdown';
import type { Options as RehypeHighlightOptions } from 'rehype-highlight';
import rehypeHighlight from 'rehype-highlight';
import rehypeKatex from 'rehype-katex';
import remarkGfm from 'remark-gfm';
import remarkMath from 'remark-math';
import { Text } from '../text';

const rehypeHighlightLite: [typeof rehypeHighlight, RehypeHighlightOptions] = [
  rehypeHighlight,
  { detect: false },
];

const defaultComponents: Components = {
  h1: ({ children }) => (
    <Text
      as="h1"
      typography="title-xl-bold"
      className="mb-3 mt-6 first:mt-0"
    >
      {children}
    </Text>
  ),
  h2: ({ children }) => (
    <Text
      as="h2"
      typography="title-lg-semibold"
      className="mb-2 mt-5 first:mt-0"
    >
      {children}
    </Text>
  ),
  h3: ({ children }) => (
    <Text
      as="h3"
      typography="title-md-semibold"
      className="mb-2 mt-4 first:mt-0"
    >
      {children}
    </Text>
  ),
  h4: ({ children }) => (
    <Text
      as="h4"
      typography="title-sm-semibold"
      className="mb-1.5 mt-3 first:mt-0"
    >
      {children}
    </Text>
  ),
  p: ({ children }) => (
    <Text
      as="p"
      typography="body-md-regular"
      className="mb-3 leading-relaxed last:mb-0"
    >
      {children}
    </Text>
  ),
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  em: ({ children }) => <em className="italic">{children}</em>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-blue-600 underline decoration-blue-200 underline-offset-2 transition-colors hover:text-blue-700 hover:decoration-blue-400 dark:text-blue-400 dark:decoration-blue-700 dark:hover:text-blue-300 dark:hover:decoration-blue-500"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-[3px] border-border pl-4 text-muted-foreground [&>p]:mb-1.5">
      {children}
    </blockquote>
  ),
  ul: ({ children }) => (
    <ul className="mb-3 ml-5 list-disc space-y-1 last:mb-0 marker:text-muted-foreground">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="mb-3 ml-5 list-decimal space-y-1 last:mb-0 marker:text-muted-foreground">
      {children}
    </ol>
  ),
  li: ({ children }) => (
    <Text
      as="li"
      typography="body-md-regular"
      className="leading-relaxed"
    >
      {children}
    </Text>
  ),
  code: ({ className, children }) => {
    if (className) {
      return <code className={className}>{children}</code>;
    }
    return (
      <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-foreground">
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-lg bg-gray-900 p-4 font-mono text-[0.85rem] leading-relaxed text-gray-100 last:mb-0 dark:bg-gray-800">
      {children}
    </pre>
  ),
  hr: () => <hr className="my-5 border-border" />,
  table: ({ children }) => (
    <div className="my-3 overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="border-b border-border bg-background">{children}</thead>
  ),
  tbody: ({ children }) => <tbody>{children}</tbody>,
  tr: ({ children }) => <tr className="border-b border-border last:border-0">{children}</tr>,
  th: ({ children }) => (
    <Text
      as="th"
      typography="body-xs-semibold"
      className="px-3 py-2 text-left text-muted-foreground"
    >
      {children}
    </Text>
  ),
  td: ({ children }) => (
    <Text
      as="td"
      typography="body-sm-regular"
      className="px-3 py-2"
    >
      {children}
    </Text>
  ),
};

export interface MarkdownRendererProps {
  children: string;
  components?: Components;
  className?: string;
}

export function MarkdownRenderer({ children, components, className }: MarkdownRendererProps) {
  const mergedComponents = components ? { ...defaultComponents, ...components } : defaultComponents;

  return (
    <div className={cn('max-w-none', className)}>
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex, rehypeHighlightLite]}
        components={mergedComponents}
      >
        {children}
      </Markdown>
    </div>
  );
}
