import { Image } from 'expo-image';
import { View } from 'react-native';
import type { Avatar as A } from '../game/types.ts';
import { BEARD, EYES, HAIR, HEADS, ICONS, SHIRTS, SKIN, iconKey, parsePerson, type Person } from './faces.ts';

const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;

/** A person in their own colors: each part is a mask the app tints, with the shading laid over them. */
function PersonArt({ look }: { look: Person }) {
  const head = HEADS[`${look.base}-${look.style}`]!;
  const layers: [number, string?][] = [
    [head.skin, SKIN[look.skin]],
    ...(look.beard ? ([[BEARD, HAIR[look.hair]]] as [number, string][]) : []),
    [head.shirt, SHIRTS[look.shirt]],
    [head.hair, HAIR[look.hair]],
    [head.iris, EYES[look.eyes]],
    [head.light],
  ];
  return layers.map(([src, tint], i) => <Image key={i} source={src} tintColor={tint} style={fill} contentFit="contain" />);
}

/** A player's person or animal, on a circle of their own color. */
export function Avatar({ avatar, size = 44, ring }: { avatar: A; size?: number; ring?: string }) {
  const rim = ring ? Math.max(3, Math.round(size / 18)) : 0;
  const d = size - rim * 2;
  const look = parsePerson(avatar.face);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: ring, padding: rim }}>
      <View style={{ width: d, height: d, borderRadius: d / 2, overflow: 'hidden', backgroundColor: avatar.color }}>
        {look ? (
          <View style={{ position: 'absolute', left: d * 0.09, width: d * 0.82, top: d * 0.05, height: d * 1.025 }}>
            <PersonArt look={look} />
          </View>
        ) : (
          <Image source={ICONS[iconKey(avatar.face)]} style={{ position: 'absolute', left: d * 0.1, width: d * 0.8, top: d * 0.1, height: d * 0.92 }} contentFit="contain" contentPosition="bottom" />
        )}
      </View>
    </View>
  );
}
