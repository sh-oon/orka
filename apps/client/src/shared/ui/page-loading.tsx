export function PageLoading() {
  return (
    <div
      className="flex items-center justify-center py-20 text-muted-foreground"
      data-test-id="page-loading"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
    </div>
  );
}
