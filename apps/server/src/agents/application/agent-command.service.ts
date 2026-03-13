import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { AGENT_REPOSITORY, type AgentRepositoryPort } from '../domain/ports/agent.repository.port';

@Injectable()
export class AgentCommandService {
  constructor(@Inject(AGENT_REPOSITORY) private agentRepository: AgentRepositoryPort) {}

  async updatePublic(id: string, isPublic: boolean) {
    const agent = await this.agentRepository.findOne(id);
    if (!agent) throw new NotFoundException('Agent not found');
    await this.agentRepository.updatePublic(id, isPublic);
    return { id, isPublic };
  }

  async updateSystemPrompt(id: string, systemPrompt: string | null) {
    const agent = await this.agentRepository.findOne(id);
    if (!agent) throw new NotFoundException('Agent not found');
    await this.agentRepository.updateSystemPrompt(id, systemPrompt);
    return { id, systemPrompt };
  }

  async syncHandler(handlerId: string, name: string, description: string): Promise<void> {
    await this.agentRepository.syncHandler({ handlerId, name, description });
  }
}
