import type { ReactNode } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { t } from '../i18n/index.ts';
import { Loader } from './Loader.tsx';
import { Screen } from './Screen.tsx';
import { C, GUTTER, MAX_W } from './theme.ts';

/** The shape of the lobby while the room is being made, so the real one lands in the same places. */
export function RoomSkeleton({ left }: { left?: ReactNode }) {
  const { width } = useWindowDimensions();
  const cover = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 24) / 4);
  const block = (w: number | `${number}%`, h: number, key?: number) => <View key={key} style={{ width: w, height: h, backgroundColor: C.line }} />;
  return (
    <Screen title={t('Lobby')} left={left} style={{ gap: 16 }}>
      <View accessible accessibilityLabel={t('Opening your room')} style={{ height: 136, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
        <Loader size={16} />
      </View>
      {block('100%', 46)}
      {block('100%', 60)}
      {block('45%', 24)}
      <View style={{ flexDirection: 'row', gap: 8 }}>{[0, 1, 2, 3].map((i) => block(cover, cover, i))}</View>
      {block('35%', 24)}
      {block(64, 64)}
      <View style={{ flex: 1 }} />
      {block('100%', 62)}
    </Screen>
  );
}
