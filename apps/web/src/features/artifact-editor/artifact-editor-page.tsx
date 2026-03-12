import { Button, Flex, Text } from '@orka/ui';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Download, Loader2 } from 'lucide-react';
import { useTask } from '@/queries';
import { ArtifactRenderer } from './artifact-renderer';
import { useExport } from './use-export';

interface ArtifactEditorPageProps {
  taskId: string;
  artifactIndex: number;
}

export function ArtifactEditorPage({ taskId, artifactIndex }: ArtifactEditorPageProps) {
  const { data: task } = useTask(taskId);
  const { exportArtifact, isExporting, getExportFormat } = useExport();

  const artifact = task?.artifacts?.[artifactIndex];

  if (!artifact) {
    return (
      <Flex
        direction="column"
        align="center"
        justify="center"
        className="h-full"
      >
        <Text
          as="p"
          typography="body-sm-regular"
          className="text-muted-foreground"
        >
          Artifact를 찾을 수 없습니다
        </Text>
        <Link
          to="/activity/$id"
          params={{ id: taskId }}
          className="mt-2 text-primary"
        >
          돌아가기
        </Link>
      </Flex>
    );
  }

  const exportFormat = getExportFormat(artifact);

  return (
    <Flex
      direction="column"
      className="h-full bg-background"
    >
      {/* Header */}
      <Flex
        as="header"
        align="center"
        gap={3}
        className="shrink-0 border-b border-border bg-background px-4 py-3"
      >
        <Link
          to="/activity/$id"
          params={{ id: taskId }}
          className="rounded-xl p-2 text-muted-foreground hover:bg-muted"
          data-test-id="artifact-editor-back"
        >
          <ArrowLeft size={20} />
        </Link>
        <div className="min-w-0 flex-1">
          <Text
            as="h1"
            typography="body-sm-bold"
          >
            {artifact.name ?? 'Artifact'}
          </Text>
          <Text
            as="p"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            편집 모드
          </Text>
        </div>
        {exportFormat && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => exportArtifact(artifact)}
            disabled={isExporting}
            data-test-id="artifact-export-button"
          >
            {isExporting ? (
              <Loader2
                size={16}
                className="animate-spin"
              />
            ) : (
              <Download size={16} />
            )}
            <span className="ml-1.5">.{exportFormat}</span>
          </Button>
        )}
      </Flex>

      {/* Editor */}
      <div className="flex-1 overflow-hidden p-4">
        <ArtifactRenderer artifact={artifact} />
      </div>
    </Flex>
  );
}
