import { Pressable, Text, View } from 'react-native';
import { C, F } from './theme.ts';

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
    <View style={{ flexDirection: 'row', gap: 10 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            disabled={disabled}
            onPress={() => onChange(o.value)}
            style={{
              flex: 1,
              backgroundColor: on ? C.cardHi : C.card,
              borderRadius: 14,
              padding: 14,
              borderWidth: 2,
              borderColor: on ? C.accent2 : 'transparent',
              opacity: disabled && !on ? 0.5 : 1,
            }}
          >
            <Text style={{ color: C.text, fontFamily: F.display, fontSize: 18, textAlign: 'center' }}>{o.label}</Text>
            {o.sub && <Text style={{ color: C.dim, fontSize: 12, textAlign: 'center', marginTop: 2 }}>{o.sub}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}
