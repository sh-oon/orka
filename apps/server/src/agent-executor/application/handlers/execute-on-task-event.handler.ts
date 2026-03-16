import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import type { Prisma } from '@orka/prisma';
import { TaskCreatedEvent } from '../../../tasks/domain/events/task-created.event';
import { TaskResumedEvent } from '../../../tasks/domain/events/task-resumed.event';
import { AgentExecutorService } from '../../agent-executor.service';

@EventsHandler(TaskCreatedEvent, TaskResumedEvent)
export class ExecuteOnTaskEventHandler
  implements IEventHandler<TaskCreatedEvent | TaskResumedEvent>
{
  private readonly logger = new Logger(ExecuteOnTaskEventHandler.name);

  constructor(private readonly agentExecutor: AgentExecutorService) {}

  handle(event: TaskCreatedEvent | TaskResumedEvent): void {
    if (!event.userMessage && (!event.messageParts || !Array.isArray(event.messageParts))) {
      return;
    }

    const eventName = event instanceof TaskCreatedEvent ? 'TaskCreated' : 'TaskResumed';
    this.logger.log(`${eventName} → executeAsync(task: ${event.taskId}, agent: ${event.agentId})`);

    this.agentExecutor.executeAsync(
      event.agentId,
      event.taskId,
      event.userMessage,
      event.messageParts as Prisma.InputJsonValue
    );
  }
}
