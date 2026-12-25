import type { ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { C } from './theme.ts';

/** The panel things sit on. */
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
    <View style={[{ backgroundColor: face, borderWidth: 4, borderColor: ring ?? face }, style]}>
      <View style={[{ flexGrow: 1 }, inner]}>{children}</View>
    </View>
  );
}
