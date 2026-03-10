import type { Message } from '@orka/types';
import { Icon, Text } from '@orka/ui';

// ---------------------------------------------------------------------------
// Pipeline step definitions
// ---------------------------------------------------------------------------

interface PipelineStep {
  id: string;
  label: string;
  patterns: RegExp[];
}

const DOC_PIPELINE_STEPS: PipelineStep[] = [
  { id: 'search', label: '검색', patterns: [/웹에서 검색/, /검색 결과/, /검색하고 있습니다/] },
  { id: 'plan', label: '기획', patterns: [/기획하고 있습니다/, /기획 완료/, /구조를 설계/] },
  { id: 'write', label: '작성', patterns: [/본문.*작성/, /본문 작성 완료/, /작성하고 있습니다/] },
  { id: 'review', label: '검토', patterns: [/품질.*검토/, /검토 결과/, /검토하고 있습니다/] },
  { id: 'style', label: '스타일', patterns: [/레이아웃.*구성/, /스타일.*적용/, /SDUI/] },
];

// ---------------------------------------------------------------------------
// Step detection
// ---------------------------------------------------------------------------

function detectActiveSteps(messages: Message[]): Set<string> {
  const activeSteps = new Set<string>();

  for (const msg of messages) {
    if (msg.role !== 'agent') continue;
    for (const part of msg.parts) {
      if (part.type !== 'text') continue;
      for (const step of DOC_PIPELINE_STEPS) {
        for (const pattern of step.patterns) {
          if (pattern.test(part.text)) {
            activeSteps.add(step.id);
          }
        }
      }
    }
  }

  return activeSteps;
}

function getCurrentStep(messages: Message[]): string | null {
  let lastStep: string | null = null;

  for (const msg of messages) {
    if (msg.role !== 'agent') continue;
    for (const part of msg.parts) {
      if (part.type !== 'text') continue;
      for (const step of DOC_PIPELINE_STEPS) {
        for (const pattern of step.patterns) {
          if (pattern.test(part.text)) {
            lastStep = step.id;
          }
        }
      }
    }
  }

  return lastStep;
}

// ---------------------------------------------------------------------------
// PipelineProgress
// ---------------------------------------------------------------------------

export interface PipelineProgressProps {
  messages: Message[];
  isActive: boolean;
}

export function PipelineProgress({ messages, isActive }: PipelineProgressProps) {
  const activeSteps = detectActiveSteps(messages);
  const currentStep = getCurrentStep(messages);

  // Only show pipeline if at least 2 steps have been detected
  if (activeSteps.size < 2) return null;

  const currentStepIndex = DOC_PIPELINE_STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div
      className="mx-4 mb-3 rounded-lg border border-gray-200 bg-white px-4 py-3"
      data-test-id="pipeline-progress"
    >
      <div className="flex items-center justify-between">
        {DOC_PIPELINE_STEPS.map((step, index) => {
          const stepIndex = DOC_PIPELINE_STEPS.findIndex((s) => s.id === step.id);
          const isCompleted = activeSteps.has(step.id) && stepIndex < currentStepIndex;
          const isCurrent = step.id === currentStep;
          return (
            <div
              key={step.id}
              className="flex items-center"
            >
              {index > 0 && (
                <div
                  className={`mx-2 h-0.5 w-8 ${
                    isCompleted || isCurrent ? 'bg-blue-400' : 'bg-gray-200'
                  }`}
                />
              )}
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-medium ${
                    isCompleted
                      ? 'bg-blue-600 text-white'
                      : isCurrent
                        ? 'border-2 border-blue-600 bg-blue-50 text-blue-600'
                        : 'border border-gray-300 bg-gray-50 text-gray-400'
                  }`}
                >
                  {isCompleted ? (
                    <Icon
                      name="check"
                      size={14}
                    />
                  ) : isCurrent && isActive ? (
                    <div className="h-2 w-2 animate-pulse rounded-full bg-blue-600" />
                  ) : (
                    index + 1
                  )}
                </div>
                <Text
                  as="span"
                  typography="body-xs-medium"
                  className={isCompleted || isCurrent ? 'text-blue-600' : 'text-gray-400'}
                >
                  {step.label}
                </Text>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
