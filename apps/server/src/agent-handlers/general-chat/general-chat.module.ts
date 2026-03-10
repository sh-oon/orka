import { Module } from '@nestjs/common';
import { TasksModule } from '../../tasks/tasks.module';
import { WebSearchModule } from '../web-search/web-search.module';
import { GeneralChatHandler } from './general-chat.handler';

@Module({
  imports: [WebSearchModule, TasksModule],
  providers: [GeneralChatHandler],
  exports: [GeneralChatHandler],
})
export class GeneralChatModule {}
