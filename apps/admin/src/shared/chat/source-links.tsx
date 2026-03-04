import { Text } from '@a2a/ui';

// ---------------------------------------------------------------------------
// Source parsing
// ---------------------------------------------------------------------------

interface SourceLink {
  index: number;
  title: string;
  url: string;
}

function parseSourceLinks(text: string): { body: string; sources: SourceLink[] } | null {
  const sourceSeparatorIndex = text.indexOf('Sources:');
  if (sourceSeparatorIndex === -1) return null;

  const body = text.slice(0, sourceSeparatorIndex).trim();
  const sourcesSection = text.slice(sourceSeparatorIndex + 'Sources:'.length).trim();

  const sourcePattern = /\[(\d+)\]\s+(.+?)\s+-\s+(https?:\/\/\S+)/g;
  const sources: SourceLink[] = [];
  for (const match of sourcesSection.matchAll(sourcePattern)) {
    sources.push({
      index: parseInt(match[1], 10),
      title: match[2].trim(),
      url: match[3].trim(),
    });
  }

  if (sources.length === 0) return null;
  return { body, sources };
}

function getDomain(url: string): string {
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return url;
  }
}

function getFaviconUrl(url: string): string {
  try {
    const domain = new URL(url).origin;
    return `${domain}/favicon.ico`;
  } catch {
    return '';
  }
}

// ---------------------------------------------------------------------------
// CitationBadge
// ---------------------------------------------------------------------------

function CitationBadge({ index, url }: { index: number; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-[10px] font-semibold text-blue-700 transition-colors hover:bg-blue-200"
      title={`Source [${index}]`}
      data-test-id={`citation-badge-${index}`}
    >
      {index}
    </a>
  );
}

// ---------------------------------------------------------------------------
// CitationText
// ---------------------------------------------------------------------------

function CitationText({ text, sources }: { text: string; sources: SourceLink[] }) {
  const sourceMap = new Map(sources.map((s) => [s.index, s]));

  // Replace [N] references with citation badges
  const parts: React.ReactNode[] = [];
  const citationPattern = /\[(\d+)\]/g;
  let lastIndex = 0;

  for (const match of text.matchAll(citationPattern)) {
    // Add text before the citation
    if (match.index! > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const idx = parseInt(match[1], 10);
    const source = sourceMap.get(idx);
    if (source) {
      parts.push(
        <CitationBadge
          key={`cite-${match.index}`}
          index={idx}
          url={source.url}
        />
      );
    } else {
      parts.push(match[0]);
    }
    lastIndex = match.index! + match[0].length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return (
    <Text
      as="p"
      typography="body-sm-regular"
      className="whitespace-pre-wrap"
    >
      {parts}
    </Text>
  );
}

// ---------------------------------------------------------------------------
// SourceCards
// ---------------------------------------------------------------------------

function SourceCards({ sources }: { sources: SourceLink[] }) {
  return (
    <div
      className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
      data-test-id="source-cards"
    >
      {sources.map((source) => (
        <a
          key={source.index}
          href={source.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2.5 rounded-lg border border-gray-200 bg-white p-2.5 transition-colors hover:border-blue-200 hover:bg-blue-50"
          data-test-id={`source-card-${source.index}`}
        >
          <img
            src={getFaviconUrl(source.url)}
            alt=""
            className="h-4 w-4 rounded-sm"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
          <div className="min-w-0 flex-1">
            <Text
              as="span"
              typography="body-xs-medium"
              className="block truncate"
            >
              {source.title}
            </Text>
            <Text
              as="span"
              typography="body-xs-regular"
              className="text-muted-foreground"
            >
              {getDomain(source.url)}
            </Text>
          </div>
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[10px] font-medium text-gray-500">
            {source.index}
          </span>
        </a>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// SourceLinksRenderer
// ---------------------------------------------------------------------------

export function SourceLinksRenderer({ text }: { text: string }) {
  const parsed = parseSourceLinks(text);

  if (!parsed) {
    return (
      <Text
        as="p"
        typography="body-sm-regular"
        className="whitespace-pre-wrap"
      >
        {text}
      </Text>
    );
  }

  return (
    <div data-test-id="source-links-renderer">
      <CitationText
        text={parsed.body}
        sources={parsed.sources}
      />
      <SourceCards sources={parsed.sources} />
    </div>
  );
}

/** Check if text contains source links */
export function hasSourceLinks(text: string): boolean {
  return parseSourceLinks(text) !== null;
}
