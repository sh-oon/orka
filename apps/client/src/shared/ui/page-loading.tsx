export function PageLoading() {
  return (
    <div
      className="flex items-center justify-center py-20 text-slate-400"
      data-test-id="page-loading"
    >
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-200 border-t-indigo-500" />
    </div>
  );
}
