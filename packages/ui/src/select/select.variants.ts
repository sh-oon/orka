import { cva, type VariantProps } from '@a2a/shared';

export const selectTriggerVariants = cva(
  [
    'flex w-full items-center justify-between text-foreground',
    'transition-all duration-200',
    'focus-visible:outline-none',
    'disabled:cursor-not-allowed disabled:opacity-50',
  ],
  {
    variants: {
      variant: {
        default: [
          'bg-transparent border-b-2 border-border px-1',
          'focus-visible:border-[var(--input-border-focus)]',
        ],
        filled: [
          'bg-input-filled-bg border-2 border-transparent rounded-xl px-4',
          'focus-visible:border-[var(--input-border-focus)]',
        ],
      },
      state: {
        default: '',
        error: '',
        success: '',
        warning: '',
      },
      selectSize: {
        sm: 'h-10 text-sm',
        md: 'h-12 text-sm',
        lg: 'h-14 text-base',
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
      selectSize: 'md',
    },
  }
);

export type SelectTriggerVariants = VariantProps<typeof selectTriggerVariants>;

/**
 * Size tokens for select layout, mapped per `selectSize` variant.
 *
 * - `iconSize`    — default px size for chevron / check icons
 * - `typography`  — typography variant for trigger and item text
 * - `itemHeight`  — height class for dropdown items
 * - `floating`    — padding and label position tokens for floating-label mode
 */
export const selectSizeConfig = {
  sm: {
    iconSize: 14,
    typography: 'body-sm-regular',
    itemHeight: 'h-9',
    floating: {
      inputPadding: 'pt-4 pb-0.5',
      labelDefault: 'top-1/2 -translate-y-1/2 text-sm',
      labelFloated: 'top-2 translate-y-0 scale-75',
    },
  },
  md: {
    iconSize: 16,
    typography: 'body-sm-regular',
    itemHeight: 'h-10',
    floating: {
      inputPadding: 'pt-5 pb-1',
      labelDefault: 'top-1/2 -translate-y-1/2 text-sm',
      labelFloated: 'top-2 translate-y-0 scale-75',
    },
  },
  lg: {
    iconSize: 20,
    typography: 'body-md-regular',
    itemHeight: 'h-11',
    floating: {
      inputPadding: 'pt-6 pb-1',
      labelDefault: 'top-1/2 -translate-y-1/2 text-base',
      labelFloated: 'top-2 translate-y-0 scale-75',
    },
  },
} as const;
