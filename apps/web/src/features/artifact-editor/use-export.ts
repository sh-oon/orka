import { useCallback, useState } from 'react';
import type { Artifact } from '@orka/types';
import { apiClient } from '@/lib/api-client';

type ExportFormat = 'pptx' | 'docx' | 'xlsx';

type EditableSchema = 'editable-presentation' | 'editable-document' | 'editable-spreadsheet';

const SCHEMA_FORMAT_MAP: Record<EditableSchema, ExportFormat> = {
  'editable-presentation': 'pptx',
  'editable-document': 'docx',
  'editable-spreadsheet': 'xlsx',
};

function extractEditableInfo(artifact: Artifact): {
  schema: EditableSchema;
  data: Record<string, unknown>;
} | null {
  const dataPart = artifact.parts.find((p) => p.type === 'data');
  if (!dataPart || dataPart.type !== 'data') return null;

  const partData = dataPart.data as Record<string, unknown>;
  const schema = partData.schema as string | undefined;

  if (!schema || !(schema in SCHEMA_FORMAT_MAP)) return null;

  return { schema: schema as EditableSchema, data: partData.data as Record<string, unknown> };
}

export function useExport() {
  const [isExporting, setIsExporting] = useState(false);

  const exportArtifact = useCallback(async (artifact: Artifact) => {
    const info = extractEditableInfo(artifact);
    if (!info) return;

    setIsExporting(true);
    try {
      const format = SCHEMA_FORMAT_MAP[info.schema];
      const filename = artifact.name ?? 'export';

      const response = await apiClient.post('export', {
        json: { format, filename, data: info.data },
      });

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setIsExporting(false);
    }
  }, []);

  const getExportFormat = useCallback((artifact: Artifact): ExportFormat | null => {
    const info = extractEditableInfo(artifact);
    return info ? SCHEMA_FORMAT_MAP[info.schema] : null;
  }, []);

  return { exportArtifact, isExporting, getExportFormat };
}
