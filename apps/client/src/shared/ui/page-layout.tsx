import type { ReactNode } from 'react';
import { cn } from '@orka/utils';

interface PageLayoutProps {
  children: ReactNode;
  className?: string;
}

export function PageLayout({ children, className }: PageLayoutProps) {
  return (
    <div
      className={cn('px-6', className)}
      style={{ paddingTop: '1.5rem' }}
    >
      {children}
    </div>
  );
}
