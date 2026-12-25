import { useState } from 'react';
import { ActivityIndicator, type ViewStyle } from 'react-native';
import { Txt, fitSize } from './Txt.tsx';
import { Bump } from './motion.tsx';
import { C } from './theme.ts';
import { Tap } from './Tap.tsx';

const LOOK = {
  /** The one thing to do on a screen. */
  primary: { face: C.action, words: '#FFFFFF' },
  secondary: { face: C.soft, words: C.link },
  /** Just the words. */
  ghost: { face: undefined, words: C.link },
};

export function Button({
  title,
  onPress,
  kind = 'primary',
  small = kind === 'ghost',
  disabled,
  busy,
  style,
}: {
  title: string;
  onPress: () => void;
  kind?: keyof typeof LOOK;
  small?: boolean;
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
}) {
  const [w, setW] = useState(0);
  const size = small ? 17 : 20;
  const { face, words } = LOOK[kind];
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
        <Bump
          on={!disabled}
          by={1.04}
          style={{
            opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
            backgroundColor: face,
            borderRadius: 29,
            minHeight: small ? 46 : 58,
            paddingHorizontal: 16,
            paddingVertical: 8,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {busy ? (
            <ActivityIndicator color={words} />
          ) : (
            <Txt f="m" size={w ? fitSize(title, w - 34, 1, size, 14) : size} c={words} center lines={1}>
              {title}
            </Txt>
          )}
        </Bump>
      )}
    </Tap>
  );
}
