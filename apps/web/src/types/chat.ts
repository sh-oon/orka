import type { Artifact } from '@orka/types';

export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  text: string;
  timestamp: string;
  isStatus?: boolean;
  statusStep?: string;
  statusPhase?: 'start' | 'end';
  isError?: boolean;
  artifact?: Artifact;
}
