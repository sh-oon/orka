import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskFailedEvent } from '../../../tasks/domain/events/task-failed.event';

@EventsHandler(TaskFailedEvent)
export class TaskFailedHandler implements IEventHandler<TaskFailedEvent> {
  private readonly logger = new Logger(TaskFailedHandler.name);

  handle(event: TaskFailedEvent): void {
    this.logger.warn(
      `Task failed: ${event.taskId} (agent: ${event.agentId}, user: ${event.userId ?? 'anonymous'}, error: ${event.error ?? 'unknown'})`
    );
  }
}
