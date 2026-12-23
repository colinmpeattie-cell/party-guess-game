import { t } from '../i18n/index.ts';
import { useState } from 'react';
import { Alert, Pressable, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { Mode } from '../game/types.ts';
import { createOnline } from '../backend/online.ts';
import { TESTING, createTestRoom } from '../backend/testRoom.ts';
import { loadProfile, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Screen } from '../ui/Screen.tsx';
import { AVATAR_COLORS, C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Txt, fitSize } from '../ui/Txt.tsx';

export default function Host() {
  const { test } = useLocalSearchParams<{ test?: string }>();
  const [mode, setMode] = useState<Mode>('party');
  const [busy, setBusy] = useState(false);
  const { width } = useWindowDimensions();
  const title = t('Host a game');

  const create = async () => {
    const profile = await loadProfile();
    if (!profile) return router.replace('/profile');
    setBusy(true);
    try {
      const game = TESTING && test
        ? createTestRoom(profile.name, profile.avatar, mode, mode === 'duos' ? 1 : Number(test))
        : await createOnline(profile.name, profile.avatar, mode);
      setGame(game);
      router.replace('/room');
    } catch (e: any) {
      Alert.alert(t('Could not create the room'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen back style={{ gap: 12, paddingTop: 18 }} footer={<Button title={t('Create room')} cut={['bl', 'br']} onPress={create} busy={busy} />}>
      <Txt f="l" size={fitSize(title, Math.min(width, MAX_W) - 2 * GUTTER, 1, 42)} center lines={1} style={{ marginBottom: 6 }}>
        {title}
      </Txt>
      <ModeCard label={t('Party')} sub={t('3 to 8 players')} icons={['trex', 'flamingo', 'panda', 'robot']} on={mode === 'party'} onPress={() => setMode('party')} />
      <ModeCard label={t('Duos')} sub={t('2 players')} icons={['cat', 'shark']} on={mode === 'duos'} onPress={() => setMode('duos')} />
    </Screen>
  );
}

/** One of the two big choices; together they fill the screen. */
function ModeCard({ label, sub, icons, on, onPress }: { label: string; sub: string; icons: string[]; on: boolean; onPress: () => void }) {
  const { width, height } = useWindowDimensions();
  const face = Math.min((Math.min(width, MAX_W) - 2 * GUTTER - 60) / 4, height * 0.1, 92);
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} style={{ flex: 1, maxHeight: 340 }}>
      <Plate face={on ? C.sky : C.plate} cut={['tl', 'br']} style={{ flex: 1 }} inner={{ alignItems: 'center', justifyContent: 'center', gap: 10, padding: 10 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {icons.map((k, i) => (
            <Avatar key={k} avatar={{ emoji: '', face: k, color: AVATAR_COLORS[(i * 2 + 2) % AVATAR_COLORS.length]! }} size={face} />
          ))}
        </View>
        <View style={{ alignItems: 'center' }}>
          <Txt f="l" size={42} c={on ? C.ink : C.text} shadow={!on} center lines={1}>
            {label}
          </Txt>
          <Txt size={24} c={on ? '#0A3A5C' : C.dim} center lines={1}>
            {sub}
          </Txt>
        </View>
      </Plate>
    </Pressable>
  );
}
