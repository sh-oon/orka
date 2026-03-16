import { DomainEvent } from '../../../shared/cqrs/base.event';

export class AgentCreatedEvent extends DomainEvent {
  constructor(
    public readonly agentId: string,
    public readonly name: string,
    public readonly handlerId: string
  ) {
    super();
  }
}
