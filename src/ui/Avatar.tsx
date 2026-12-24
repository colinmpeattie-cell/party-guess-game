import { Image } from 'expo-image';
import { View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import type { Avatar as A } from '../game/types.ts';
import { plate } from './Plate.tsx';
import { Txt } from './Txt.tsx';
import { ICONS, iconKey } from './faces.ts';
import { INK } from './theme.ts';

/** The letter shown when a player has no icon. Older saved profiles stored an emoji here, so fall back to "?". */
export function avatarMark(avatar: A): string {
  const m = (avatar.emoji ?? '').trim().charAt(0).toUpperCase();
  return /^[A-Z0-9]$/.test(m) ? m : '?';
}

/** A player's icon on their own color, with the same sliced corner as the answer cards. */
export function Avatar({ avatar, size = 44, ring = INK }: { avatar: A; size?: number; ring?: string }) {
  const key = iconKey(avatar.face);
  const rim = Math.max(2, Math.round(size / 24));
  const slice = Math.max(6, size / 7);
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Polygon points={plate(0, 0, size, size, ['tl'], slice, 2)} fill={ring} />
        <Polygon points={plate(rim, rim, size - rim, size - rim, ['tl'], slice, 2)} fill={avatar.color} />
      </Svg>
      {key ? (
        <Image source={ICONS[key]} style={{ position: 'absolute', left: rim, right: rim, top: rim * 2, bottom: rim }} contentFit="contain" contentPosition={{ left: 0, bottom: 0 }} />
      ) : (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Txt f="m" size={size * 0.6} c={INK} shadow={false}>
            {avatarMark(avatar)}
          </Txt>
        </View>
      )}
    </View>
  );
}
