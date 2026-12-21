import { Image } from 'expo-image';
import { Text, View } from 'react-native';
import type { Avatar as A } from '../game/types.ts';
import { AVATAR_FACES } from './faces.ts';
import { F } from './theme.ts';

/** The letter shown when a player has no portrait. Older saved profiles stored an emoji here, so fall back to "?". */
export function avatarMark(avatar: A): string {
  const m = (avatar.emoji ?? '').trim().charAt(0).toUpperCase();
  return /^[A-Z0-9]$/.test(m) ? m : '?';
}

export function Avatar({ avatar, size = 44, ring }: { avatar: A; size?: number; ring?: string }) {
  const face = avatar.face ? AVATAR_FACES[avatar.face] : undefined;
  const border = Math.max(2, Math.round(size * 0.06));
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: avatar.color,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        borderWidth: ring ? 3 : face ? border : 0,
        borderColor: ring ?? avatar.color,
      }}
    >
      {face ? (
        <Image source={face} style={{ width: '100%', height: '100%' }} contentFit="cover" />
      ) : (
        <Text style={{ color: '#fff', fontSize: size * 0.46, fontFamily: F.display }}>{avatarMark(avatar)}</Text>
      )}
    </View>
  );
}
