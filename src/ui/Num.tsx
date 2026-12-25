import { View } from 'react-native';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/**
 * A number that changes while you watch. The block letters have a narrow 1 and no even-width digits
 * of their own, so each digit gets a space as wide as a 0 and the rest of the line stays still.
 */
export function Num({ children, size, f = 'm', c = C.ink }: { children: string; size: number; f?: 'm' | 'l'; c?: string }) {
  return (
    <View accessible accessibilityLabel={children} style={{ flexDirection: 'row' }}>
      {[...children].map((ch, i) =>
        /\d/.test(ch) ? (
          <View key={i} style={{ alignItems: 'center' }}>
            <View style={{ opacity: 0 }}>
              <Txt f={f} size={size}>
                0
              </Txt>
            </View>
            {/* Wider than the space, so a digit is never cut off. */}
            <View style={{ position: 'absolute', left: -4, right: -4 }}>
              <Txt f={f} size={size} c={c} center>
                {ch}
              </Txt>
            </View>
          </View>
        ) : (
          <Txt key={i} f={f} size={size} c={c}>
            {ch}
          </Txt>
        ),
      )}
    </View>
  );
}
