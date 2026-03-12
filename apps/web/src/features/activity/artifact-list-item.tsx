import { Flex, Text } from '@orka/ui';
import { cn } from '@orka/utils';
import { Link } from '@tanstack/react-router';
import { File, FileText, Presentation, Sheet } from 'lucide-react';
import type { ArtifactSummary } from '@/queries/use-tasks';

interface ArtifactListItemProps {
  artifact: ArtifactSummary;
}

function getArtifactTypeInfo(artifact: ArtifactSummary) {
  const dataPart = (artifact.parts as unknown[])?.find(
    (p: unknown) => (p as Record<string, unknown>).type === 'data'
  ) as Record<string, unknown> | undefined;
  const schema = (dataPart?.data as Record<string, unknown>)?.schema as string | undefined;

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

export function ArtifactListItem({ artifact }: ArtifactListItemProps) {
  const { icon, label, color } = getArtifactTypeInfo(artifact);
  const linkId = artifact.sessionId ?? artifact.taskId;

  return (
    <Link
      to="/chat/$id"
      params={{ id: linkId }}
      className="flex items-center gap-3 rounded-xl px-3 py-3.5 transition-colors hover:bg-muted/60"
      data-test-id={`artifact-item-${artifact.id}`}
    >
      <Flex
        align="center"
        justify="center"
        className={cn('h-10 w-10 shrink-0 rounded-xl', color)}
      >
        {icon}
      </Flex>

      <div className="min-w-0 flex-1">
        <Text
          as="p"
          typography="body-sm-medium"
          lineLimit={1}
        >
          {artifact.name ?? 'Untitled'}
        </Text>
        <Flex
          align="center"
          gap={2}
          className="mt-0.5"
        >
          <Text
            as="span"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            {label}
          </Text>
          <Text
            as="span"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            {new Date(artifact.createdAt).toLocaleDateString('ko-KR', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </Flex>
      </div>
    </Link>
  );
}
