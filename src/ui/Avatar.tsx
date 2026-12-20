import { Text, View } from 'react-native';
import type { Avatar as A } from '../game/types.ts';

/** The letter shown on an avatar. Older saved profiles stored an emoji here, so fall back to "?". */
export function avatarMark(avatar: A): string {
  const m = (avatar.emoji ?? '').trim().charAt(0).toUpperCase();
  return /^[A-Z0-9]$/.test(m) ? m : '?';
}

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
      <Text style={{ color: '#fff', fontSize: size * 0.46, fontWeight: '900' }}>{avatarMark(avatar)}</Text>
    </View>
  );
}
