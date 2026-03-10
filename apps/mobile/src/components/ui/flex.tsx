import type { PropsWithChildren } from 'react';
import { type FlexAlignType, View, type ViewProps, type ViewStyle } from 'react-native';

type Direction = 'row' | 'column' | 'row-reverse' | 'column-reverse';
type JustifyContent = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
type Wrap = 'nowrap' | 'wrap' | 'wrap-reverse';
type Gap = 0 | 1 | 2 | 3 | 4 | 6 | 8;

export interface FlexProps extends ViewProps {
  direction?: Direction;
  align?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justify?: JustifyContent;
  wrap?: Wrap;
  gap?: Gap;
  flex?: number;
}

const JUSTIFY_MAP: Record<JustifyContent, ViewStyle['justifyContent']> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly',
};

const ALIGN_MAP: Record<NonNullable<FlexProps['align']>, FlexAlignType> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
  baseline: 'baseline',
};

const GAP_SCALE: Record<Gap, number> = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  6: 24,
  8: 32,
};

export function Flex({
  direction = 'row',
  align,
  justify,
  wrap,
  gap,
  flex,
  style,
  children,
  ...props
}: PropsWithChildren<FlexProps>) {
  const flexStyle: ViewStyle = {
    flexDirection: direction,
    ...(align && { alignItems: ALIGN_MAP[align] }),
    ...(justify && { justifyContent: JUSTIFY_MAP[justify] }),
    ...(wrap && { flexWrap: wrap }),
    ...(gap !== undefined && { gap: GAP_SCALE[gap] }),
    ...(flex !== undefined && { flex }),
  };

  return (
    <View
      style={[flexStyle, style]}
      {...props}
    >
      {children}
    </View>
  );
}
