import { useEffect, useState, useCallback, type FormEvent } from 'react';
import {
  Button,
  Input,
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@a2a/ui';
import { useToast } from '@a2a/ui';
import { api } from '@/lib/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface ApiKeyRecord {
  id: string;
  name: string;
  keyPrefix: string;
  active: boolean;
  createdAt: string;
  lastUsedAt: string | null;
}

interface CreateApiKeyResponse extends ApiKeyRecord {
  key: string; // full key, shown only once
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function ApiKeysPage() {
  const { toast } = useToast();

  const [keys, setKeys] = useState<ApiKeyRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Create dialog state
  const [createOpen, setCreateOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [createdKey, setCreatedKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<ApiKeyRecord | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // ---------------------------------------------------------------------------
  // Load keys
  // ---------------------------------------------------------------------------

  const loadKeys = useCallback(async () => {
    try {
      const data = await api<ApiKeyRecord[]>('/api/api-keys');
      setKeys(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load API keys');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadKeys();
  }, [loadKeys]);

  // ---------------------------------------------------------------------------
  // Create key
  // ---------------------------------------------------------------------------

  async function handleCreate(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsCreating(true);

    try {
      const data = await api<CreateApiKeyResponse>('/api/api-keys', {
        method: 'POST',
        body: JSON.stringify({ name: newKeyName.trim() }),
      });
      setCreatedKey(data.key);
      toast('API key created', 'success');
      await loadKeys();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to create key', 'error');
    } finally {
      setIsCreating(false);
    }
  }

  function handleCloseCreate() {
    setCreateOpen(false);
    setNewKeyName('');
    setCreatedKey(null);
    setCopied(false);
  }

  async function copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast('Copied to clipboard', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast('Failed to copy', 'error');
    }
  }

  // ---------------------------------------------------------------------------
  // Delete / Revoke key
  // ---------------------------------------------------------------------------

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await api(`/api/api-keys/${deleteTarget.id}`, { method: 'DELETE' });
      toast('API key revoked', 'success');
      setDeleteTarget(null);
      await loadKeys();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to revoke key', 'error');
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget, loadKeys, toast]);

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  if (isLoading) {
    return (
      <div
        className="flex items-center justify-center py-20 text-gray-500"
        data-test-id="api-keys-loading"
      >
        Loading API keys...
      </div>
    );
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-md border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700"
        data-test-id="api-keys-error"
      >
        {error}
      </div>
    );
  }

  return (
    <section aria-label="API Keys management">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">API Keys</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage API keys for programmatic access to the A2A Platform
          </p>
        </div>
        <Dialog open={createOpen} onOpenChange={setCreateOpen}>
          <Button
            onClick={() => setCreateOpen(true)}
            data-test-id="api-keys-create-button"
          >
            Create API Key
          </Button>
          <DialogContent data-test-id="api-keys-create-dialog">
            <DialogHeader>
              <DialogTitle>
                {createdKey ? 'API Key Created' : 'Create API Key'}
              </DialogTitle>
              <DialogDescription>
                {createdKey
                  ? 'Copy the key below. You will not be able to see it again.'
                  : 'Give your API key a name so you can identify it later.'}
              </DialogDescription>
            </DialogHeader>

            {createdKey ? (
              <div className="mt-4 space-y-4">
                <div
                  className="flex items-center gap-2 rounded-md border border-green-200 bg-green-50 p-3"
                  data-test-id="api-keys-created-value"
                >
                  <code className="flex-1 break-all text-sm text-gray-900">
                    {createdKey}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(createdKey)}
                    data-test-id="api-keys-copy-button"
                  >
                    {copied ? 'Copied' : 'Copy'}
                  </Button>
                </div>
                <DialogFooter>
                  <Button
                    onClick={handleCloseCreate}
                    data-test-id="api-keys-create-done"
                  >
                    Done
                  </Button>
                </DialogFooter>
              </div>
            ) : (
              <form onSubmit={handleCreate} className="mt-4 space-y-4">
                <Input
                  label="Key Name"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="e.g. Production, CI/CD"
                  required
                  data-test-id="api-keys-name-input"
                />
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCloseCreate}
                    data-test-id="api-keys-create-cancel"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    loading={isCreating}
                    disabled={isCreating || !newKeyName.trim()}
                    data-test-id="api-keys-create-submit"
                  >
                    Create
                  </Button>
                </DialogFooter>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </div>

      {/* Keys list */}
      {keys.length === 0 ? (
        <div
          className="mt-8 rounded-md border border-dashed border-gray-300 px-6 py-16 text-center text-sm text-gray-500"
          data-test-id="api-keys-empty"
        >
          No API keys created yet. Create one to get started.
        </div>
      ) : (
        <div className="mt-6 space-y-3" data-test-id="api-keys-list">
          {keys.map((keyRecord) => (
            <Card key={keyRecord.id} data-test-id={`api-key-${keyRecord.id}`}>
              <CardContent className="flex items-center justify-between gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-gray-900">{keyRecord.name}</p>
                    <Badge
                      variant={keyRecord.active ? 'success' : 'default'}
                      data-test-id={`api-key-status-${keyRecord.id}`}
                    >
                      {keyRecord.active ? 'Active' : 'Revoked'}
                    </Badge>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-4 text-xs text-gray-500">
                    <span>
                      Prefix:{' '}
                      <code className="rounded bg-gray-100 px-1">
                        {keyRecord.keyPrefix}...
                      </code>
                    </span>
                    <span>
                      Created:{' '}
                      {new Date(keyRecord.createdAt).toLocaleDateString()}
                    </span>
                    {keyRecord.lastUsedAt && (
                      <span>
                        Last used:{' '}
                        {new Date(keyRecord.lastUsedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {keyRecord.active && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => setDeleteTarget(keyRecord)}
                    data-test-id={`api-key-revoke-${keyRecord.id}`}
                  >
                    Revoke
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Delete / Revoke confirmation dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent data-test-id="api-key-revoke-dialog">
          <DialogHeader>
            <DialogTitle>Revoke API Key</DialogTitle>
            <DialogDescription>
              Are you sure you want to revoke &quot;{deleteTarget?.name}&quot;?
              Any applications using this key will lose access immediately.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              data-test-id="api-key-revoke-cancel"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              loading={isDeleting}
              onClick={handleDelete}
              data-test-id="api-key-revoke-confirm"
            >
              Revoke
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
