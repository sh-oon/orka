import { DomainEvent } from '../../../shared/cqrs/base.event';

export class AgentUpdatedEvent extends DomainEvent {
  constructor(
    public readonly agentId: string,
    public readonly changes: Record<string, unknown>
  ) {
    super();
  }
}
