import { CreateAgentDto } from './create-agent.dto';

// All fields in CreateAgentDto are already optional (except name),
// so we can extend directly for the update DTO
export class UpdateAgentDto extends CreateAgentDto {}
