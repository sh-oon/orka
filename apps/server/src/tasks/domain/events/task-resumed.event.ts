import { DomainEvent } from '../../../shared/cqrs/base.event';

export class TaskResumedEvent extends DomainEvent {
  constructor(
    public readonly taskId: string,
    public readonly agentId: string,
    public readonly userMessage: string,
    public readonly messageParts: unknown
  ) {
    super();
  }
}
