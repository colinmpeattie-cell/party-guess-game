import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import type { OptionArt } from '../game/content.ts';
import { OptionCard } from './OptionCard.tsx';
import { Enter, LAND, POP } from './motion.tsx';
import { useFeelAt } from './Tap.tsx';
import { Badge } from './Badge.tsx';
import { C } from './theme.ts';

const GAP = 10;

/**
 * The four options as a 2x2 grid that fills the space it is given: cards get
 * the full width and stretch to fill all the height; our pictures crop to fit.
 * Give it a `key` per question, so each one deals its cards in.
 */
export function OptionGrid({
  options,
  selected,
  onPick,
  disabled,
  dimOthers,
}: {
  options: readonly OptionArt[];
  selected: number | null;
  onPick: (i: number) => void;
  disabled?: boolean;
  dimOthers?: boolean;
}) {
  useFeelAt('land', 60);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const w = Math.floor((box.w - GAP) / 2);
  const h = Math.floor((box.h - GAP) / 2);
  return (
    <View style={{ flex: 1, minHeight: 200 }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {w > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
          {options.map((o, i) => (
            // Dealt out from the bottom middle, one after the other.
            <Enter key={i} delay={i * 80} x={(i % 2 ? -0.5 : 0.5) * w} y={box.h * (i < 2 ? 1 : 0.6)} scale={0.7} turn={i % 2 ? 16 : -16}>
              <Pressable onPress={() => onPick(i)} disabled={disabled} accessibilityRole="button" accessibilityLabel={o.label} accessibilityState={{ selected: selected === i, disabled }}>
                {({ pressed }) => (
                  <Lift picked={selected === i} aside={!!dimOthers && selected !== i} pressed={pressed}>
                    <OptionCard art={o} slot={i} size={w} height={h} ring={selected === i ? C.action : undefined} />
                    {selected === i && (
                      <Enter scale={0.2} spring={POP} style={{ position: 'absolute', top: 10, right: 10 }}>
                        <Badge name="tick" face={C.action} size={36} />
                      </Enter>
                    )}
                  </Lift>
                )}
              </Pressable>
            </Enter>
          ))}
        </View>
      )}
    </View>
  );
}

/** Pops the picked card and lets the others step back. */
function Lift({ children, picked, aside, pressed }: { children: ReactNode; picked: boolean; aside: boolean; pressed: boolean }) {
  const scale = useSharedValue(1);
  const shade = useSharedValue(1);
  useEffect(() => {
    if (pressed) scale.set(withTiming(0.95, { duration: 70 }));
    else if (picked) scale.set(withSequence(withTiming(1.07, { duration: 90 }), withSpring(1.015, POP)));
    else scale.set(withSpring(aside ? 0.93 : 1, LAND));
    shade.set(withTiming(aside ? 0.6 : 1, { duration: 160 }));
  }, [scale, shade, picked, aside, pressed]);
  const style = useAnimatedStyle(() => ({ opacity: shade.get(), transform: [{ scale: scale.get() }] }));
  return <Animated.View style={style}>{children}</Animated.View>;
}
