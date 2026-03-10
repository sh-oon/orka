import { cva, type VariantProps } from '@orka/utils';

export const textareaVariants = cva(
  [
    'flex w-full text-foreground',
    'transition-all duration-200',
    'placeholder:text-muted-foreground',
    'focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:opacity-50',
    'resize-vertical',
  ],
  {
    variants: {
      variant: {
        default: [
          'bg-transparent border-b-2 border-border px-1 py-2',
          'focus-visible:border-[var(--input-border-focus)]',
        ],
        filled: [
          'bg-input-filled-bg border-2 border-transparent rounded-xl px-4 py-2',
          'focus-visible:border-[var(--input-border-focus)]',
        ],
      },
      state: {
        default: '',
        error: '',
        success: '',
        warning: '',
      },
      textareaSize: {
        sm: 'min-h-24 text-sm',
        md: 'min-h-32 text-sm',
        lg: 'min-h-40 text-base',
      },
    },
    compoundVariants: [
      {
        variant: 'default',
        state: 'error',
        class: 'border-input-border-error focus-visible:border-input-border-error',
      },
      {
        variant: 'filled',
        state: 'error',
        class: 'border-input-border-error focus-visible:border-input-border-error',
      },
      {
        variant: 'default',
        state: 'success',
        class: 'border-input-border-success focus-visible:border-input-border-success',
      },
      {
        variant: 'filled',
        state: 'success',
        class: 'border-input-border-success focus-visible:border-input-border-success',
      },
      {
        variant: 'default',
        state: 'warning',
        class: 'border-input-border-warning focus-visible:border-input-border-warning',
      },
      {
        variant: 'filled',
        state: 'warning',
        class: 'border-input-border-warning focus-visible:border-input-border-warning',
      },
    ],
    defaultVariants: {
      variant: 'default',
      state: 'default',
      textareaSize: 'md',
    },
  }
);

export type TextareaVariants = VariantProps<typeof textareaVariants>;
