import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskCanceledEvent } from '../../../tasks/domain/events/task-canceled.event';

@EventsHandler(TaskCanceledEvent)
export class TaskCanceledHandler implements IEventHandler<TaskCanceledEvent> {
  private readonly logger = new Logger(TaskCanceledHandler.name);

  handle(event: TaskCanceledEvent): void {
    this.logger.log(
      `Task canceled: ${event.taskId} (agent: ${event.agentId}, user: ${event.userId ?? 'anonymous'})`
    );
  }
}
