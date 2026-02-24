import type { SduiBlock } from './blocks';

export interface SduiSection {
  key: string;
  blocks: SduiBlock[];
}

export interface SduiResponse {
  version: string;
  sections: SduiSection[];
  generatedAt: string;
  ttl: number;
}
