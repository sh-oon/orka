import type { ReactNode } from 'react';

interface PageLayoutProps {
  children: ReactNode;
  className?: string;
}

export function PageLayout({ children, className }: PageLayoutProps) {
  return (
    <div
      className={`px-6${className ? ` ${className}` : ''}`}
      style={{ paddingTop: 'max(var(--sat), 3rem)' }}
    >
      {children}
    </div>
  );
}
