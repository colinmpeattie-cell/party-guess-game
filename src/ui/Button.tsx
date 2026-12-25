import { useRef, useState } from 'react';
import type { ViewStyle } from 'react-native';
import { Loader } from './Loader.tsx';
import { Txt, fitSize } from './Txt.tsx';
import { Bump } from './motion.tsx';
import { C } from './theme.ts';
import { Tap } from './Tap.tsx';
import type { Moment } from '../fx/feedback.ts';

const LOOK = {
  /** The one thing to do on a screen. */
  primary: ['ink', 'surface'],
  secondary: ['surface', 'ink'],
  /** Just the words. */
  ghost: [undefined, 'ink'],
  /** Just the words, on black. */
  ghostOnInk: [undefined, 'surface'],
} as const;

export function Button({
  title,
  onPress,
  kind = 'primary',
  small = kind.startsWith('ghost'),
  disabled,
  busy,
  sound,
  style,
}: {
  title: string;
  /** If it returns a promise, more presses are ignored until that settles, so a double tap can't make two rooms. */
  onPress: () => unknown;
  kind?: keyof typeof LOOK;
  small?: boolean;
  disabled?: boolean;
  busy?: boolean;
  /** Null if `onPress` makes its own. */
  sound?: Moment | null;
  style?: ViewStyle;
}) {
  const [w, setW] = useState(0);
  const working = useRef(false);
  const press = async () => {
    if (working.current) return;
    working.current = true;
    try {
      await onPress();
    } finally {
      working.current = false;
    }
  };
  const size = small ? 18 : 25;
  const fit = w ? fitSize(title, w - 34, 1, size, 14) : size;
  // Words too long even at the smallest size take two lines, so a price is never cut off.
  const lines = fit <= 14 ? 2 : 1;
  const face = LOOK[kind][0] && C[LOOK[kind][0]];
  const words = C[LOOK[kind][1]];
  return (
    <Tap
      onPress={press}
      sound={sound}
      disabled={disabled || busy}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled, busy: !!busy }}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      squeeze={0.97}
      style={style}
    >
      {({ pressed }) => (
        // Bounces when it becomes pressable, such as Start once everyone is in.
        <Bump
          on={!disabled}
          by={1.04}
          style={{
            opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
            backgroundColor: face,
            minHeight: small ? 46 : 62,
            paddingHorizontal: 16,
            paddingVertical: 8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {busy ? (
            <Loader color={words} />
          ) : (
            <Txt f="m" size={fit} c={words} center lines={lines}>
              {title}
            </Txt>
          )}
        </Bump>
      )}
    </Tap>
  );
}
