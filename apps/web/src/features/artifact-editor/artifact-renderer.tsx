import type {
  Artifact,
  EditableDocument,
  EditablePresentation,
  EditableSpreadsheet,
} from '@orka/types';
import { Flex, Text } from '@orka/ui';
import { DocumentEditor } from './editors/document-editor';
import { PresentationEditor } from './editors/presentation-editor';
import { SpreadsheetEditor } from './editors/spreadsheet-editor';

type EditableSchema = 'editable-presentation' | 'editable-document' | 'editable-spreadsheet';

function isEditableSchema(schema: string): schema is EditableSchema {
  return ['editable-presentation', 'editable-document', 'editable-spreadsheet'].includes(schema);
}

function extractEditableData(artifact: Artifact): {
  schema: EditableSchema;
  data: Record<string, unknown>;
} | null {
  const dataPart = artifact.parts.find((p) => p.type === 'data');
  if (!dataPart || dataPart.type !== 'data') return null;

  const partData = dataPart.data as Record<string, unknown>;
  const schema = partData.schema as string | undefined;

  if (!schema || !isEditableSchema(schema)) return null;

  return { schema, data: partData.data as Record<string, unknown> };
}

interface ArtifactRendererProps {
  artifact: Artifact;
  readOnly?: boolean;
  onArtifactChange?: (artifact: Artifact) => void;
}

export function ArtifactRenderer({
  artifact,
  readOnly = false,
  onArtifactChange,
}: ArtifactRendererProps) {
  const editable = extractEditableData(artifact);

  if (!editable) {
    return <FallbackRenderer artifact={artifact} />;
  }

  const updateData = (newData: Record<string, unknown>) => {
    if (!onArtifactChange) return;
    const updatedParts = artifact.parts.map((p) => {
      if (p.type !== 'data') return p;
      const partData = p.data as Record<string, unknown>;
      return { ...p, data: { ...partData, data: newData } };
    });
    onArtifactChange({ ...artifact, parts: updatedParts });
  };

  switch (editable.schema) {
    case 'editable-presentation':
      return (
        <PresentationEditor
          presentation={editable.data as unknown as EditablePresentation}
          onChange={(p) => updateData(p as unknown as Record<string, unknown>)}
          readOnly={readOnly}
        />
      );
    case 'editable-document':
      return (
        <DocumentEditor
          document={editable.data as unknown as EditableDocument}
          onChange={(d) => updateData(d as unknown as Record<string, unknown>)}
          readOnly={readOnly}
        />
      );
    case 'editable-spreadsheet':
      return (
        <SpreadsheetEditor
          spreadsheet={editable.data as unknown as EditableSpreadsheet}
          onChange={(s) => updateData(s as unknown as Record<string, unknown>)}
          readOnly={readOnly}
        />
      );
  }
}

function FallbackRenderer({ artifact }: { artifact: Artifact }) {
  return (
    <Flex
      direction="column"
      gap={2}
      className="rounded-xl border border-border bg-background p-4"
      data-test-id="artifact-fallback"
    >
      <Text
        as="h3"
        typography="body-sm-bold"
      >
        {artifact.name ?? 'Artifact'}
      </Text>
      {artifact.parts.map((part, i) => {
        if (part.type === 'text') {
          return (
            <Text
              key={i}
              as="p"
              typography="body-sm-regular"
              className="whitespace-pre-wrap"
            >
              {part.text}
            </Text>
          );
        }
        if (part.type === 'data') {
          return (
            <pre
              key={i}
              className="overflow-auto rounded-lg bg-gray-900 p-3 text-xs text-green-400"
            >
              {JSON.stringify(part.data, null, 2)}
            </pre>
          );
        }
        return null;
      })}
    </Flex>
  );
}
