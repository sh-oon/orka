import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { EventBus } from '@nestjs/cqrs';
import { AgentCreatedEvent } from '../domain/events/agent-created.event';
import { AgentUpdatedEvent } from '../domain/events/agent-updated.event';
import { AGENT_REPOSITORY, type AgentRepositoryPort } from '../domain/ports/agent.repository.port';

@Injectable()
export class AgentCommandService {
  constructor(
    @Inject(AGENT_REPOSITORY) private agentRepository: AgentRepositoryPort,
    private eventBus: EventBus
  ) {}

  async updatePublic(id: string, isPublic: boolean) {
    const agent = await this.agentRepository.findOne(id);
    if (!agent) throw new NotFoundException('Agent not found');
    await this.agentRepository.updatePublic(id, isPublic);
    this.eventBus.publish(new AgentUpdatedEvent(id, { isPublic }));
    return { id, isPublic };
  }

  async updateSystemPrompt(id: string, systemPrompt: string | null) {
    const agent = await this.agentRepository.findOne(id);
    if (!agent) throw new NotFoundException('Agent not found');
    await this.agentRepository.updateSystemPrompt(id, systemPrompt);
    this.eventBus.publish(new AgentUpdatedEvent(id, { systemPrompt }));
    return { id, systemPrompt };
  }

  async syncHandler(handlerId: string, name: string, description: string): Promise<void> {
    await this.agentRepository.syncHandler({ handlerId, name, description });
    this.eventBus.publish(new AgentCreatedEvent(handlerId, name, handlerId));
  }
}
