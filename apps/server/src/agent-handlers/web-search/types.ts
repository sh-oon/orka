export interface TavilySearchResult {
  title: string;
  url: string;
  content: string;
  score: number;
  publishedDate?: string;
  rawContent?: string;
}

export interface SearchResult {
  query: string;
  results: TavilySearchResult[];
  responseTime: number;
}

export interface SynthesisResult {
  answer: string;
  sources: Array<{ title: string; url: string }>;
}
