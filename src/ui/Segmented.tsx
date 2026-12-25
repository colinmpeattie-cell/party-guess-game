import { View } from 'react-native';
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
  return (
    <View style={{ flexDirection: 'row', padding: 4, backgroundColor: C.surface }}>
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
            <View style={{ minHeight: 44, paddingVertical: 8, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.ink : undefined }}>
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
