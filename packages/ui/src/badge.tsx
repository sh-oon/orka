import { type HTMLAttributes, type ReactNode } from 'react';

type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  children: ReactNode;
  'data-test-id'?: string;
}

const variantClasses: Record<BadgeVariant, string> = {
  default:
    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  success:
    'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
  warning:
    'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  error:
    'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
  info:
    'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
};

export function Badge({
  variant = 'default',
  children,
  className,
  'data-test-id': testId,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${variantClasses[variant]} ${className ?? ''}`.trim()}
      data-test-id={testId}
      {...props}
    >
      {children}
    </span>
  );
}
