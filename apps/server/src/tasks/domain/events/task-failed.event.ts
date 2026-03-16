import { DomainEvent } from '../../../shared/cqrs/base.event';

export class TaskFailedEvent extends DomainEvent {
  constructor(
    public readonly taskId: string,
    public readonly agentId: string,
    public readonly userId: string | null,
    public readonly error?: string
  ) {
    super();
  }
}
