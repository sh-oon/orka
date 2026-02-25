import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { tavily } from '@tavily/core';
import type { SearchResult } from '../types';

@Injectable()
export class TavilySearchService {
  private readonly logger = new Logger(TavilySearchService.name);
  private readonly client: ReturnType<typeof tavily> | null;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('TAVILY_API_KEY');
    if (apiKey) {
      this.client = tavily({ apiKey });
    } else {
      this.logger.warn('TAVILY_API_KEY is not set. Web search will return empty results.');
      this.client = null;
    }
  }

  async search(query: string): Promise<SearchResult> {
    if (!this.client) {
      return { query, results: [], responseTime: 0 };
    }

    this.logger.log(`Searching for: "${query}"`);

    const response = await this.client.search(query, {
      searchDepth: 'advanced',
      maxResults: 5,
      includeRawContent: 'markdown',
    });

    const results = response.results.map((r) => ({
      title: r.title,
      url: r.url,
      content: r.content,
      score: r.score,
      publishedDate: r.publishedDate ?? undefined,
      rawContent: r.rawContent ?? undefined,
    }));

    this.logger.log(`Found ${results.length} results in ${response.responseTime}ms`);

    return {
      query: response.query,
      results,
      responseTime: response.responseTime,
    };
  }
}
