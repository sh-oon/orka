import { cn } from '@a2a/shared';

export interface TopLayoutProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Content rendered in the left side of the header (e.g. logo, brand) */
  logo?: React.ReactNode;
  /** Navigation items rendered after the logo */
  nav?: React.ReactNode;
  /** Content rendered in the right side of the header (e.g. user menu, actions) */
  actions?: React.ReactNode;
  /** aria-label for the header nav element */
  navLabel?: string;
  /** Max width constraint for header content */
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '5xl' | '6xl' | '7xl' | 'full';
  /** Additional className for the header element */
  headerClassName?: string;
  ref?: React.Ref<HTMLDivElement>;
}

const maxWidthMap = {
  sm: 'max-w-screen-sm',
  md: 'max-w-screen-md',
  lg: 'max-w-screen-lg',
  xl: 'max-w-screen-xl',
  '2xl': 'max-w-screen-2xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '6xl': 'max-w-6xl',
  '7xl': 'max-w-7xl',
  full: 'max-w-full',
} as const;

export function TopLayout({
  logo,
  nav,
  actions,
  navLabel = 'Main navigation',
  maxWidth = '7xl',
  headerClassName,
  className,
  children,
  ref,
  ...props
}: TopLayoutProps) {
  return (
    <div
      ref={ref}
      className={cn('flex min-h-screen flex-col', className)}
      {...props}
    >
      <header
        className={cn(
          'border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-950',
          headerClassName
        )}
      >
        <nav
          className={cn(
            'mx-auto flex items-center justify-between px-6 py-3',
            maxWidthMap[maxWidth]
          )}
          aria-label={navLabel}
        >
          <div className="flex items-center gap-6">
            {logo}
            {nav}
          </div>
          {actions && <div className="flex items-center gap-4">{actions}</div>}
        </nav>
      </header>

      <main className={cn('mx-auto w-full flex-1 px-6 py-8', maxWidthMap[maxWidth])}>
        {children}
      </main>
    </div>
  );
}
