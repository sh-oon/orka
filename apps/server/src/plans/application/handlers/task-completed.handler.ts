import { Logger } from '@nestjs/common';
import { EventsHandler, IEventHandler } from '@nestjs/cqrs';
import { TaskCompletedEvent } from '../../../tasks/domain/events/task-completed.event';
import { UsageService } from '../usage.service';

@EventsHandler(TaskCompletedEvent)
export class TaskCompletedHandler implements IEventHandler<TaskCompletedEvent> {
  private readonly logger = new Logger(TaskCompletedHandler.name);

  constructor(private readonly usageService: UsageService) {}

  async handle(event: TaskCompletedEvent): Promise<void> {
    if (!event.userId) return;

    try {
      await this.usageService.recordUsage(event.userId);
      this.logger.log(`Usage recorded for user ${event.userId} (task: ${event.taskId})`);
    } catch (error) {
      this.logger.error(`Failed to record usage for user ${event.userId}: ${error}`);
    }
  }
}
