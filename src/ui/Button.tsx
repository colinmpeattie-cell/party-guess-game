import { ActivityIndicator, Pressable, Text, type ViewStyle } from 'react-native';
import { C, F } from './theme.ts';

export function Button({
  title,
  onPress,
  kind = 'primary',
  disabled,
  busy,
  style,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'ghost';
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
}) {
  const bg = kind === 'primary' ? C.accent : kind === 'secondary' ? C.cardHi : 'transparent';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          paddingVertical: 16,
          paddingHorizontal: 20,
          borderRadius: 16,
          alignItems: 'center',
          opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={C.text} />
      ) : (
        <Text style={{ color: kind === 'ghost' ? C.dim : C.text, fontSize: 18, fontFamily: F.heavy }}>{title}</Text>
      )}
    </Pressable>
  );
}
