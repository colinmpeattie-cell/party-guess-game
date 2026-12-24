import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { C, R } from './theme.ts';

/** The rounded panel things sit on. */
export function Plate({
  children,
  face = C.surface,
  ring,
  style,
  inner,
}: {
  children?: ReactNode;
  face?: string;
  /** An outline, to pick this one out. */
  ring?: string;
  style?: StyleProp<ViewStyle>;
  inner?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={[{ backgroundColor: face, borderRadius: R.card, borderCurve: 'continuous', borderWidth: 3, borderColor: ring ?? face }, style]}>
      <View style={[{ flexGrow: 1 }, inner]}>{children}</View>
    </View>
  );
}
