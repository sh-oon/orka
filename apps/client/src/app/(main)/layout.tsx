import { AuthInitializer } from './auth-initializer';

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthInitializer>
      <div className="flex min-h-screen flex-col">
        <main className="flex-1">{children}</main>
      </div>
    </AuthInitializer>
  );
}
