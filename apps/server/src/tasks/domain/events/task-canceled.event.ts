import { DomainEvent } from '../../../shared/cqrs/base.event';

export class TaskCanceledEvent extends DomainEvent {
  constructor(
    public readonly taskId: string,
    public readonly agentId: string,
    public readonly userId: string | null
  ) {
    super();
  }
}
