import { cn } from '@a2a/shared';
import type { TextAlign, Typography } from './text.variants';
import { alignClassMap } from './text.variants';

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  as?: React.ElementType;
  typography?: Typography;
  lineLimit?: number;
  align?: TextAlign;
  ref?: React.Ref<HTMLElement>;
}

export function Text({
  as: Component = 'p',
  typography = 'text-md-regular',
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
        typography,
        className
      )}
      style={{ ...lineLimitStyle, ...style }}
      {...props}
    />
  );
}
