import { ActivityIndicator, type ViewStyle } from 'react-native';
import { Plate, type Corner } from './Plate.tsx';
import { Txt, fitSize } from './Txt.tsx';
import { Bump } from './motion.tsx';
import { useState } from 'react';
import { C } from './theme.ts';
import { Tap } from './Tap.tsx';

const FACE = { primary: C.pink, secondary: C.sky, amber: C.amber, go: C.lime, ghost: C.plate };

export function Button({
  title,
  onPress,
  kind = 'primary',
  small = kind === 'ghost',
  cut,
  disabled,
  busy,
  style,
}: {
  title: string;
  onPress: () => void;
  kind?: keyof typeof FACE;
  small?: boolean;
  /** Which corners are sliced off. Stacked buttons slice only their outer ones. */
  cut?: readonly Corner[];
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
}) {
  const [w, setW] = useState(0);
  const size = small ? 22 : 30;
  return (
    <Tap
      onPress={onPress}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!busy }}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      squeeze={0.97}
      style={style}
    >
      {({ pressed }) => (
        // Bounces when it becomes pressable, such as Start once everyone is in.
        <Bump on={!disabled} by={1.04} style={{ opacity: disabled ? 0.4 : 1, top: pressed ? 3 : 0 }}>
          <Plate face={FACE[kind]} cut={cut} depth={pressed ? 4 : 7} inner={{ minHeight: small ? 40 : 56, marginBottom: 7, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center' }}>
            {busy ? (
              <ActivityIndicator color={kind === 'ghost' ? C.text : C.ink} />
            ) : (
              <Txt f={small ? 's' : 'm'} size={w ? fitSize(title, w - 28, 1, size, 14) : size} c={kind === 'ghost' ? C.text : C.ink} shadow={false} center lines={1}>
                {title}
              </Txt>
            )}
          </Plate>
        </Bump>
      )}
    </Tap>
  );
}
