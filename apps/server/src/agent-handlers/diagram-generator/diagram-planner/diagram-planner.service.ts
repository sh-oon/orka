import { Injectable, Logger } from '@nestjs/common';
import { LlmService } from '../../../llm/llm.service';
import type { DiagramIntent, DiagramPlan } from '../types/diagram.types';
import { buildDiagramPlannerMessages } from './diagram-planner.prompt';

@Injectable()
export class DiagramPlannerService {
  private readonly logger = new Logger(DiagramPlannerService.name);

  constructor(private llm: LlmService) {}

  async plan(intent: DiagramIntent): Promise<DiagramPlan> {
    const config = this.llm.resolveStepConfig('diagram-planner');
    const messages = buildDiagramPlannerMessages(JSON.stringify(intent));

    this.logger.log(`Planning diagram layout with ${config.provider}/${config.model}`);

    const plan = await this.llm.chatJson<DiagramPlan>(messages, {
      provider: config.provider,
      model: config.model,
      temperature: 0.3,
      maxTokens: 4096,
    });

    this.logger.log(
      `Diagram planned: "${plan.title}" — ${plan.nodes.length} nodes, ` +
        `${plan.edges.length} edges, ${plan.groups.length} groups`
    );

    return plan;
  }
}
