import { useEffect } from 'react';
import { Pressable, type GestureResponderEvent, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { rememberTap } from './grow.tsx';
import { feel, type Moment } from '../fx/feedback.ts';
import { POP } from './motion.tsx';

const Box = Animated.createAnimatedComponent(Pressable);

/** Everything you can press: it squeezes under the finger, springs back, and gives a light tap. */
export function Tap({ onPress, onPressIn, onPressOut, style, squeeze = 0.94, ...rest }: Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; squeeze?: number }) {
  const s = useSharedValue(1);
  const moving = useAnimatedStyle(() => ({ transform: [{ scale: s.get() }] }));
  const press = onPress
    ? (e: GestureResponderEvent) => {
        feel('tap');
        const box = (e.currentTarget as unknown as Partial<Element> | null)?.getBoundingClientRect?.();
        if (box?.width) rememberTap(box.left + box.width / 2, box.top + box.height / 2, box.width);
        else rememberTap(e.nativeEvent.pageX, e.nativeEvent.pageY, 0);
        onPress(e);
      }
    : undefined;
  return (
    <Box
      {...rest}
      onPress={press}
      onPressIn={(e) => {
        s.set(withTiming(squeeze, { duration: 70 }));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        s.set(withSpring(1, POP));
        onPressOut?.(e);
      }}
      style={[style, moving]}
    />
  );
}

/** Plays a moment's sound and buzz once, `ms` after mounting. */
export function useFeelAt(moment: Moment, ms: number, on = true) {
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => feel(moment), ms);
    return () => clearTimeout(id);
  }, [moment, ms, on]);
}
