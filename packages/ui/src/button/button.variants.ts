import { cva, type VariantProps } from '@orka/utils';

export const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 cursor-pointer',
    'whitespace-nowrap',
    'transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40',
    'disabled:pointer-events-none',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-button-primary text-button-primary-foreground hover:bg-button-primary-hover active:bg-button-primary-pressed disabled:bg-button-primary-disabled disabled:text-button-primary-foreground',
        secondary:
          'bg-button-secondary text-button-secondary-foreground hover:bg-button-secondary-hover active:bg-button-secondary-pressed',
        destructive:
          'bg-button-destructive text-button-destructive-foreground hover:bg-button-destructive-hover active:bg-button-destructive-pressed',
        outline:
          'border border-button-outline-border bg-transparent text-button-outline-foreground hover:bg-button-outline-hover active:bg-button-outline-pressed',
        ghost:
          'bg-transparent text-button-ghost-foreground hover:bg-button-ghost-hover active:bg-button-ghost-pressed',
      },
      size: {
        sm: 'h-10 px-4 label-md-medium',
        md: 'h-12 px-5 label-lg-medium',
        lg: 'h-14 px-8 body-md-medium',
      },
      rounded: {
        none: 'rounded-none',
        sm: 'rounded-sm',
        md: 'rounded-md',
        lg: 'rounded-lg',
        xl: 'rounded-xl',
        full: 'rounded-full',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      rounded: 'xl',
    },
  }
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;
