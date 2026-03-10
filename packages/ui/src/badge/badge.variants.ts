import { cva, type VariantProps } from '@orka/utils';

export const badgeVariants = cva(
  'inline-flex items-center px-3 py-1 text-xs font-medium transition-all duration-200',
  {
    variants: {
      variant: {
        default: 'bg-badge-default text-badge-default-foreground',
        /** @deprecated Alias for `default`. Use `default` instead. */
        secondary: 'bg-badge-default text-badge-default-foreground',
        destructive: 'bg-badge-destructive text-badge-destructive-foreground',
        success: 'bg-badge-success text-badge-success-foreground',
        warning: 'bg-badge-warning text-badge-warning-foreground',
        outline: 'border border-badge-outline-border text-badge-outline-foreground bg-transparent',
      },
      rounded: {
        none: 'rounded-none',
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-lg',
        full: 'rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      rounded: 'full',
    },
  }
);

export type BadgeVariants = VariantProps<typeof badgeVariants>;
