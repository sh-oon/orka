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

export interface SlideChartData {
  chartType: 'bar' | 'line' | 'pie' | 'donut';
  labels: string[];
  series: { name: string; values: number[]; color?: string }[];
}

export interface SlideKeyStat {
  value: string;
  label: string;
}

export interface SlideHints {
  layout: 'content' | 'stats' | 'chart' | 'comparison' | 'timeline' | 'image-text';
  chartData?: SlideChartData | null;
  keyStats?: SlideKeyStat[] | null;
  imageQuery?: string | null;
}

export interface WriterSection {
  sectionId: string;
  title: string;
  content: string;
  wordCount: number;
  slideHints?: SlideHints;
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
