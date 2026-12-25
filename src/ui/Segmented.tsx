import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';
import { Tap } from './Tap.tsx';

/** Two or three choices in one track, like the iPhone's own. */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  disabled,
}: {
  options: { value: T; label: string; sub?: string }[];
  value: T;
  onChange: (v: T) => void;
  disabled?: boolean;
}) {
  // The black block slides over to the new choice.
  const [w, setW] = useState(0);
  const at = options.findIndex((o) => o.value === value);
  const x = useSharedValue(at);
  useEffect(() => {
    x.set(withTiming(at, { duration: 180 }));
  }, [x, at]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() * w }] }));
  return (
    <View style={{ padding: 4, backgroundColor: C.surface }}>
      <View style={{ flexDirection: 'row' }} onLayout={(e) => setW(e.nativeEvent.layout.width / options.length)}>
        {w > 0 && <Animated.View style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, width: w, backgroundColor: C.ink }, slide]} />}
        {options.map((o) => {
          const on = o.value === value;
          return (
            <Tap
              key={String(o.value)}
              disabled={disabled}
              onPress={() => onChange(o.value)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={{ flex: 1 }}
            >
              <View style={{ minHeight: 44, paddingVertical: 8, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' }}>
                <Txt f="m" size={18} c={on ? C.surface : C.ink} center lines={1}>
                  {o.label}
                </Txt>
                {o.sub && (
                  <Txt size={15} c={on ? C.surface : C.ink} center lines={1}>
                    {o.sub}
                  </Txt>
                )}
              </View>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

/** One of a row of small choices that wraps, such as languages or decks. */
export function Chip({ label, on, faded, onPress }: { label: string; on: boolean; faded?: boolean; onPress: () => void }) {
  return (
    <Tap
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={label}
      style={{ opacity: faded ? 0.6 : 1, minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: on ? C.ink : C.surface }}
    >
      <Txt f="m" size={17} c={on ? C.surface : C.ink}>
        {label}
      </Txt>
    </Tap>
  );
}
