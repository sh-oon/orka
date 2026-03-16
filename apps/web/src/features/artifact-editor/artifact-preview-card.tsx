import type { Artifact } from '@orka/types';
import { Flex, Text } from '@orka/ui';
import { cn } from '@orka/utils';
import { File, FileText, Presentation, Sheet } from 'lucide-react';

function getArtifactTypeInfo(artifact: Artifact): {
  icon: React.ReactNode;
  label: string;
  color: string;
} {
  const dataPart = artifact.parts.find((p) => p.type === 'data');
  const schema =
    dataPart?.type === 'data' ? (dataPart.data as Record<string, unknown>)?.schema : undefined;

  switch (schema) {
    case 'editable-presentation':
      return {
        icon: <Presentation size={18} />,
        label: '프레젠테이션',
        color: 'text-orange-500 bg-orange-50 dark:bg-orange-950',
      };
    case 'editable-document':
      return {
        icon: <FileText size={18} />,
        label: '문서',
        color: 'text-blue-500 bg-blue-50 dark:bg-blue-950',
      };
    case 'editable-spreadsheet':
      return {
        icon: <Sheet size={18} />,
        label: '스프레드시트',
        color: 'text-green-500 bg-green-50 dark:bg-green-950',
      };
    default:
      return {
        icon: <File size={18} />,
        label: '파일',
        color: 'text-muted-foreground bg-muted',
      };
  }
}

interface ArtifactPreviewCardProps {
  artifact: Artifact;
  onClick?: () => void;
}

export function ArtifactPreviewCard({ artifact, onClick }: ArtifactPreviewCardProps) {
  const { icon, label, color } = getArtifactTypeInfo(artifact);

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3',
        'transition-all hover:border-primary/50 hover:shadow-sm',
        onClick && 'cursor-pointer'
      )}
      data-test-id={`artifact-preview-${artifact.index}`}
    >
      <Flex
        align="center"
        justify="center"
        className={cn('h-10 w-10 shrink-0 rounded-lg', color)}
      >
        {icon}
      </Flex>
      <div className="min-w-0 flex-1 text-left">
        <Text
          as="p"
          typography="body-sm-medium"
          className="truncate text-foreground"
        >
          {artifact.name ?? 'Untitled'}
        </Text>
        <Text
          as="p"
          typography="body-xs-regular"
          className="text-muted-foreground"
        >
          {label}
        </Text>
      </div>
    </button>
  );
}
