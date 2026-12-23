import { useEffect } from 'react';
import { PixelRatio, View } from 'react-native';
import { Image } from 'expo-image';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { useUnit } from './Bomb.tsx';

const FIRE = require('../../assets/ui/fire.png');
const FRAMES = 8;

/** A row of flames as wide as its parent. They grow when it mounts and burn until it goes. */
export function Fire({ size = 1, flip = false }: { /** 1 is 24 art pixels tall. */ size?: number; flip?: boolean }) {
  const u = useUnit() * size;
  const calm = useReducedMotion();
  const grow = useSharedValue(0);
  const film = useSharedValue(0);
  useEffect(() => {
    grow.set(withTiming(1, { duration: 350, easing: Easing.out(Easing.back(2)) }));
    if (!calm) film.set(withRepeat(withTiming(FRAMES, { duration: 640, easing: Easing.linear }), -1));
  }, [grow, film, calm]);
  // Whole screen pixels, so the next frame never peeks in at the edge.
  const h = PixelRatio.roundToNearestPixel(24 * u);
  const up = useAnimatedStyle(() => ({ transform: [{ translateY: h * (1 - grow.get()) }] }));
  const frame = useAnimatedStyle(() => ({ transform: [{ translateY: -h * (Math.floor(film.get()) % FRAMES) }] }));
  return (
    <View pointerEvents="none" style={{ height: h, overflow: 'hidden', transform: [{ scaleX: flip ? -1 : 1 }] }}>
      <Animated.View style={[{ height: h, overflow: 'hidden' }, up]}>
        {/* Smaller flames need more than one picture to reach across. */}
        <Animated.View style={[{ flexDirection: 'row' }, frame]}>
          {Array.from({ length: Math.ceil(1 / size) }, (_, i) => (
            <Image key={i} source={FIRE} style={{ width: 240 * u, height: h * FRAMES }} contentFit="fill" />
          ))}
        </Animated.View>
      </Animated.View>
    </View>
  );
}
