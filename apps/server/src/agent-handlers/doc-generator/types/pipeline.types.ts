import type { SDUIComponent } from '@orka/types';

export interface DocumentOutline {
  title: string;
  description: string;
  sections: {
    id: string;
    title: string;
    purpose: string;
    keyPoints: string[];
    order: number;
  }[];
  metadata: {
    tone: 'formal' | 'casual' | 'technical' | 'creative';
    audience: string;
  };
}

export interface WriterSection {
  sectionId: string;
  title: string;
  content: string;
  wordCount: number;
}

export interface WriterOutput {
  sections: WriterSection[];
  totalWordCount: number;
}

export interface StyledDocument {
  screen: {
    id: string;
    title: string;
    root: SDUIComponent;
  };
}

export interface SectionFeedback {
  sectionId: string;
  score: number;
  issues: string[];
  suggestions: string[];
}

export interface CriticFeedback {
  overallScore: number;
  needsRevision: boolean;
  sectionFeedback: SectionFeedback[];
  generalNotes: string;
}

export interface PipelineState {
  userRequest: string;
  outline?: DocumentOutline;
  writerOutput?: WriterOutput;
  styledDocument?: StyledDocument;
  criticFeedback?: CriticFeedback;
  revisionCount: number;
}
