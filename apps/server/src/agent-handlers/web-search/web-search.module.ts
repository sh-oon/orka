import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { SynthesizerService } from './services/synthesizer.service';
import { TavilySearchService } from './services/tavily-search.service';
import { WebSearchHandler } from './web-search.handler';

@Module({
  imports: [TasksModule],
  providers: [TavilySearchService, SynthesizerService, WebSearchHandler],
  exports: [WebSearchHandler, TavilySearchService],
})
export class WebSearchModule {}
