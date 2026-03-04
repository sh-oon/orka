import { cva, type VariantProps } from '@a2a/shared';

export const inputVariants = cva(
  [
    'flex w-full text-foreground',
    'transition-all duration-200',
    'placeholder:text-muted-foreground',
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
      inputSize: {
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
      inputSize: 'md',
    },
  }
);

export type InputVariants = VariantProps<typeof inputVariants>;

/**
 * Size tokens for adornment layout, mapped per `inputSize` variant.
 *
 * - `iconSize`  — default px size for internally-owned icons (clear, toggle)
 * - `typography` — typography utility class matching the input font-size
 * - `padding`   — input padding when adornment is present (line style)
 * - `offset`    — adornment container inset from the edge (line style)
 * - `filledPadding`  — input padding when adornment is present (filled style)
 * - `filledOffset`   — adornment container inset from the edge (filled style)
 * - `floating`  — tokens for floating-label mode
 */
export const inputSizeConfig = {
  sm: {
    iconSize: 16,
    typography: 'body-sm-regular',
    padding: { start: 'pl-7', end: 'pr-7' },
    offset: { start: 'pl-1', end: 'pr-1' },
    filledPadding: { start: 'pl-10', end: 'pr-10' },
    filledOffset: { start: 'pl-4', end: 'pr-4' },
    floating: {
      inputPadding: 'pt-4 pb-0.5',
      // content area center: pt-4(16) + (40-16-2)/2 = 27px
      labelDefault: 'top-[27px] -translate-y-1/2 text-sm',
      labelFloated: 'top-1 translate-y-0 scale-75',
      filledLabelDefault: 'top-1/2 -translate-y-1/2 text-sm',
      filledLabelFloated: 'top-2 translate-y-0 scale-75',
      labelStart: 'left-7',
      filledLabelStart: 'left-10',
    },
  },
  md: {
    iconSize: 18,
    typography: 'body-sm-regular',
    padding: { start: 'pl-8', end: 'pr-8' },
    offset: { start: 'pl-1', end: 'pr-1' },
    filledPadding: { start: 'pl-11', end: 'pr-11' },
    filledOffset: { start: 'pl-4', end: 'pr-4' },
    floating: {
      inputPadding: 'pt-5 pb-1',
      // content area center: pt-5(20) + (48-20-4)/2 = 32px
      labelDefault: 'top-[32px] -translate-y-1/2 text-sm',
      labelFloated: 'top-1 translate-y-0 scale-75',
      filledLabelDefault: 'top-1/2 -translate-y-1/2 text-sm',
      filledLabelFloated: 'top-2 translate-y-0 scale-75',
      labelStart: 'left-8',
      filledLabelStart: 'left-11',
    },
  },
  lg: {
    iconSize: 20,
    typography: 'body-md-regular',
    padding: { start: 'pl-10', end: 'pr-10' },
    offset: { start: 'pl-1', end: 'pr-1' },
    filledPadding: { start: 'pl-13', end: 'pr-13' },
    filledOffset: { start: 'pl-4', end: 'pr-4' },
    floating: {
      inputPadding: 'pt-6 pb-1',
      // content area center: pt-6(24) + (56-24-4)/2 = 38px
      labelDefault: 'top-[38px] -translate-y-1/2 text-base',
      labelFloated: 'top-1 translate-y-0 scale-75',
      filledLabelDefault: 'top-1/2 -translate-y-1/2 text-base',
      filledLabelFloated: 'top-2 translate-y-0 scale-75',
      labelStart: 'left-10',
      filledLabelStart: 'left-13',
    },
  },
} as const;
