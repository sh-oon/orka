export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="flex flex-col overflow-hidden"
      style={{ height: '100dvh', paddingTop: 'var(--sat)', paddingBottom: 'var(--sab)' }}
    >
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}
