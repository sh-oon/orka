import { Text } from '@a2a/ui';

// ---------------------------------------------------------------------------
// EnhancedSourceCard
// ---------------------------------------------------------------------------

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

interface SourceInfo {
  index: number;
  title: string;
  url: string;
}

export function EnhancedSourceCard({ source }: { source: SourceInfo }) {
  const domain = getDomain(source.url);
  const favicon = getFaviconUrl(source.url);

  return (
    <a
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-3 transition-all hover:border-blue-300 hover:bg-blue-50 hover:shadow-sm"
      data-test-id={`enhanced-source-card-${source.index}`}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-gray-100 group-hover:bg-blue-100">
        <img
          src={favicon}
          alt=""
          className="h-4 w-4 rounded-sm"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            target.parentElement!.innerHTML = '<span class="text-xs text-gray-400">🌐</span>';
          }}
        />
      </div>
      <div className="min-w-0 flex-1">
        <Text
          as="span"
          typography="body-sm-medium"
          className="block truncate group-hover:text-blue-700"
        >
          {source.title}
        </Text>
        <Text
          as="span"
          typography="body-xs-regular"
          className="text-muted-foreground"
        >
          {domain}
        </Text>
      </div>
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-100 text-[10px] font-medium text-gray-500 group-hover:bg-blue-100 group-hover:text-blue-600">
        {source.index}
      </span>
    </a>
  );
}
