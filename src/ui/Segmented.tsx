import { View } from 'react-native';
import { Plate } from './Plate.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';
import { Bump } from './motion.tsx';
import { Tap } from './Tap.tsx';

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
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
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
            <Bump on={on} by={1.06}>
              <Plate face={on ? C.sky : C.plate} inner={{ paddingVertical: 8, paddingHorizontal: 4, alignItems: 'center', opacity: disabled && !on ? 0.5 : 1 }}>
                <Txt size={25} c={on ? C.ink : C.text} shadow={false} center lines={1}>
                  {o.label}
                </Txt>
                {o.sub && (
                  <Txt size={18} c={on ? '#0A3A5C' : C.dim} center lines={1}>
                    {o.sub}
                  </Txt>
                )}
              </Plate>
            </Bump>
          </Tap>
        );
      })}
    </View>
  );
}

/** A row of small choices that wraps, such as languages or decks. */
export function Chip({ label, on, faded, onPress }: { label: string; on: boolean; faded?: boolean; onPress: () => void }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={label} style={{ opacity: faded ? 0.55 : 1 }}>
      <Plate face={on ? C.sky : C.plate} depth={5} inner={{ minHeight: 38, paddingHorizontal: 14, justifyContent: 'center' }}>
        <Txt c={on ? C.ink : C.text} shadow={false}>
          {label}
        </Txt>
      </Plate>
    </Tap>
  );
}
