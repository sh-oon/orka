import { useState } from 'react';
import type { Artifact, SDUIComponent } from '@orka/types';
import { Badge, Button, Icon, Text } from '@orka/ui';
import { SDUIRenderer } from '@/shared/sdui/sdui-renderer';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/ui/card';
import { PartRenderer } from './message-list';

// ---------------------------------------------------------------------------
// SDUI Document detection
// ---------------------------------------------------------------------------

interface SduiDocumentData {
  documentType: 'sdui-screen';
  screen: {
    id: string;
    title: string;
    root: SDUIComponent;
  };
  metadata?: {
    wordCount?: number;
    reviewScore?: number;
    [key: string]: unknown;
  };
}

function isSduiDocument(data: unknown): data is SduiDocumentData {
  return (
    typeof data === 'object' &&
    data !== null &&
    (data as Record<string, unknown>).documentType === 'sdui-screen' &&
    typeof (data as Record<string, unknown>).screen === 'object'
  );
}

// ---------------------------------------------------------------------------
// SduiArtifactCard
// ---------------------------------------------------------------------------

function SduiArtifactCard({
  artifact,
  sduiData,
}: {
  artifact: Artifact;
  sduiData: SduiDocumentData;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const { screen, metadata } = sduiData;

  return (
    <Card data-test-id={`conversation-artifact-sdui-${artifact.index}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">
            {artifact.name ?? screen.title ?? `Document #${artifact.index}`}
          </CardTitle>
          <div className="flex items-center gap-2">
            {metadata?.wordCount && <Badge variant="secondary">{metadata.wordCount} words</Badge>}
            {metadata?.reviewScore != null && (
              <Badge variant={metadata.reviewScore >= 80 ? 'success' : 'warning'}>
                Score: {metadata.reviewScore}
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCollapsed((v) => !v)}
              aria-label={collapsed ? 'Expand document' : 'Collapse document'}
            >
              <Icon
                name={collapsed ? 'chevron-down' : 'chevron-up'}
                size={16}
              />
            </Button>
          </div>
        </div>
        {artifact.description && (
          <Text
            as="p"
            typography="body-sm-regular"
            className="text-muted-foreground"
          >
            {artifact.description}
          </Text>
        )}
      </CardHeader>
      {!collapsed && (
        <CardContent>
          <div className="rounded-lg border border-gray-100 bg-white p-4">
            <SDUIRenderer component={screen.root} />
          </div>
        </CardContent>
      )}
    </Card>
  );
}

// ---------------------------------------------------------------------------
// DefaultArtifactCard (fallback)
// ---------------------------------------------------------------------------

function DefaultArtifactCard({ artifact }: { artifact: Artifact }) {
  return (
    <Card data-test-id={`conversation-artifact-${artifact.index}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">
            {artifact.name ?? `Artifact #${artifact.index}`}
          </CardTitle>
          <Text
            as="span"
            typography="body-xs-regular"
            className="text-muted-foreground"
          >
            Index: {artifact.index}
          </Text>
        </div>
        {artifact.description && (
          <Text
            as="p"
            typography="body-sm-regular"
            className="text-muted-foreground"
          >
            {artifact.description}
          </Text>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {artifact.parts.map((part, i) => (
            <PartRenderer
              key={`artifact-${artifact.index}-part-${i}`}
              part={part}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ---------------------------------------------------------------------------
// ArtifactRenderer
// ---------------------------------------------------------------------------

export function ArtifactRenderer({ artifact }: { artifact: Artifact }) {
  // Check if any data part contains an SDUI document
  for (const part of artifact.parts) {
    if (part.type === 'data' && isSduiDocument(part.data)) {
      return (
        <SduiArtifactCard
          artifact={artifact}
          sduiData={part.data}
        />
      );
    }
  }

  return <DefaultArtifactCard artifact={artifact} />;
}
