import { Suspense } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { ArtifactEditorPage } from '@/features/artifact-editor/artifact-editor-page';
import { ErrorBoundary } from '@/shared/error-boundary';
import { PageLoading } from '@/shared/ui/page-loading';

export const Route = createFileRoute('/_main/activity/$id/artifact/$artifactIndex')({
  component: ArtifactPage,
});

function ArtifactPage() {
  const { id, artifactIndex } = Route.useParams();

  return (
    <ErrorBoundary>
      <Suspense fallback={<PageLoading />}>
        <ArtifactEditorPage
          taskId={id}
          artifactIndex={Number(artifactIndex)}
        />
      </Suspense>
    </ErrorBoundary>
  );
}
