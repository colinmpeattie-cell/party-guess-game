import { Text, View } from 'react-native';
import type { Avatar as A } from '../game/types.ts';

export function Avatar({ avatar, size = 44, ring }: { avatar: A; size?: number; ring?: string }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: avatar.color,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: ring ? 3 : 0,
        borderColor: ring,
      }}
    >
      <Text style={{ fontSize: size * 0.55 }}>{avatar.emoji}</Text>
    </View>
  );
}
