import { Image } from 'expo-image';
import { View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import type { Avatar as A } from '../game/types.ts';
import { plate } from './Plate.tsx';
import { ICONS, iconKey } from './faces.ts';
import { INK } from './theme.ts';

/** A player's icon on their own color, with the same sliced corner as the answer cards. */
export function Avatar({ avatar, size = 44, ring = INK }: { avatar: A; size?: number; ring?: string }) {
  const rim = Math.max(2, Math.round(size / 24));
  const slice = Math.max(6, size / 7);
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Polygon points={plate(0, 0, size, size, ['tl'], slice, 2)} fill={ring} />
        <Polygon points={plate(rim, rim, size - rim, size - rim, ['tl'], slice, 2)} fill={avatar.color} />
      </Svg>
      <Image source={ICONS[iconKey(avatar.face)]} style={{ position: 'absolute', left: rim, right: rim, top: rim * 2, bottom: rim }} contentFit="contain" contentPosition={{ left: 0, bottom: 0 }} />
    </View>
  );
}
