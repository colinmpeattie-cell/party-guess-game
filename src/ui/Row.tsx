import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { Icon } from './Badge.tsx';
import { Plate } from './Plate.tsx';
import { Tap } from './Tap.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** A heading with its rows under it. */
export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Txt f="m" size={20}>
        {title}
      </Txt>
      {children}
    </View>
  );
}

/** The iPhone-style switch. */
function Toggle({ on }: { on: boolean }) {
  const x = useSharedValue(on ? 22 : 0);
  useEffect(() => {
    x.set(withTiming(on ? 22 : 0, { duration: 160 }));
  }, [x, on]);
  const slide = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  return (
    <View style={{ width: 54, height: 32, padding: 4, backgroundColor: on ? C.ink : C.line }}>
      <Animated.View style={[{ width: 24, height: 24, backgroundColor: on ? C.pop : C.surface }, slide]} />
    </View>
  );
}

/** One line of a settings list: something to open, or a switch when `on` is given. */
export function Row({ title, sub, on, icon, onPress }: { title: string; sub?: string; on?: boolean; icon?: ReactNode; onPress: () => void }) {
  const isSwitch = on !== undefined;
  return (
    <Tap onPress={onPress} squeeze={0.98} accessibilityRole={isSwitch ? 'switch' : 'button'} accessibilityLabel={sub ? `${title}. ${sub}` : title} accessibilityState={isSwitch ? { checked: on } : undefined}>
      <Plate inner={{ minHeight: 52, paddingVertical: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {icon}
        <View style={{ flex: 1 }}>
          <Txt f="m" size={18}>
            {title}
          </Txt>
          {!!sub && (
            <Txt size={15} c={C.dim}>
              {sub}
            </Txt>
          )}
        </View>
        {isSwitch ? <Toggle on={on} /> : <Icon name="right" size={20} c={C.dim} />}
      </Plate>
    </Tap>
  );
}
