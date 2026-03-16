import { DomainEvent } from '../../../shared/cqrs/base.event';

export class TaskCreatedEvent extends DomainEvent {
  constructor(
    public readonly taskId: string,
    public readonly agentId: string,
    public readonly userId: string | null,
    public readonly sessionId: string,
    public readonly userMessage: string,
    public readonly messageParts: unknown
  ) {
    super();
  }
}
