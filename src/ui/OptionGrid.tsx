import { useState } from 'react';
import { Pressable, View } from 'react-native';
import type { OptionArt } from '../game/content.ts';
import { OptionCard } from './OptionCard.tsx';
import { C } from './theme.ts';

const GAP = 10;

/**
 * The four options as a 2x2 grid that fills the space it is given: cards get
 * the full width and grow taller to use the height, up to a 5:8 portrait.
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
  const [box, setBox] = useState({ w: 0, h: 0 });
  const w = Math.floor((box.w - GAP) / 2);
  const h = Math.floor(Math.min((box.h - GAP) / 2, w * 1.6));
  return (
    <View style={{ flex: 1, minHeight: 200 }} onLayout={(e) => setBox({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}>
      {w > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
          {options.map((o, i) => (
            <Pressable key={i} onPress={() => onPick(i)} disabled={disabled} accessibilityRole="button" accessibilityLabel={`${i + 1} ${o.label}`}>
              {({ pressed }) => (
                <View style={{ transform: [{ scale: pressed ? 0.97 : 1 }] }}>
                  <OptionCard
                    art={o}
                    number={i + 1}
                    size={w}
                    height={h}
                    highlight={selected === i ? C.accent2 : undefined}
                    dim={dimOthers && selected !== i}
                  />
                </View>
              )}
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
