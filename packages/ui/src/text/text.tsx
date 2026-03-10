import { cn } from '@orka/utils';
import type { TextAlign, Typography } from './text.variants';
import { alignClassMap, colorClassMap } from './text.variants';

export type TextColor = keyof typeof colorClassMap;

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  typography?: Typography;
  color?: TextColor;
  lineLimit?: number;
  align?: TextAlign;
  ref?: React.Ref<HTMLElement>;
}

export function Text({
  as: Component = 'p',
  typography = 'body-md-regular',
  color,
  lineLimit,
  align,
  className,
  style,
  ref,
  ...props
}: TextProps) {
  const lineLimitStyle = lineLimit
    ? {
        display: '-webkit-box',
        WebkitBoxOrient: 'vertical' as const,
        WebkitLineClamp: lineLimit,
        overflow: 'hidden',
      }
    : undefined;

  return (
    <Component
      ref={ref}
      className={cn(
        align && alignClassMap[align],
        color && colorClassMap[color],
        typography,
        className
      )}
      style={{ ...lineLimitStyle, ...style }}
      {...props}
    />
  );
}
