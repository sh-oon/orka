import type { PropsWithChildren } from 'react';
import { View, type ViewProps, type ViewStyle } from 'react-native';

type Columns = 1 | 2 | 3 | 4 | 6 | 12;
type Gap = 0 | 1 | 2 | 3 | 4 | 6 | 8;

export interface GridProps extends ViewProps {
  columns?: Columns;
  gap?: Gap;
}

const GAP_SCALE: Record<Gap, number> = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 24,
  8: 32,
};

export function Grid({
  columns = 1,
  gap = 0,
  style,
  children,
  ...props
}: PropsWithChildren<GridProps>) {
  const gapValue = GAP_SCALE[gap];
  const itemWidth = `${100 / columns}%` as const;

  const containerStyle: ViewStyle = {
    flexDirection: 'row',
    flexWrap: 'wrap',
    ...(gapValue > 0 && { gap: gapValue }),
  };

  return (
    <View
      style={[containerStyle, style]}
      {...props}
    >
      {Array.isArray(children)
        ? children.map((child, i) => (
            <View
              key={child?.key ?? i}
              style={{ width: itemWidth }}
            >
              {child}
            </View>
          ))
        : children}
    </View>
  );
}
