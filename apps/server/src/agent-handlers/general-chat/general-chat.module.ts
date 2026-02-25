import { Module } from '@nestjs/common';
import { WebSearchModule } from '../web-search/web-search.module';
import { GeneralChatHandler } from './general-chat.handler';

@Module({
  imports: [WebSearchModule],
  providers: [GeneralChatHandler],
  exports: [GeneralChatHandler],
})
export class GeneralChatModule {}
