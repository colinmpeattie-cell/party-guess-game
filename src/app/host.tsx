import { t } from '../i18n/index.ts';
import { useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { Mode } from '../game/types.ts';
import { createOnline } from '../backend/online.ts';
import { TESTING, createTestRoom } from '../backend/testRoom.ts';
import { loadProfile, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Badge } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Screen } from '../ui/Screen.tsx';
import { AVATAR_COLORS, C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Txt } from '../ui/Txt.tsx';
import { Tap } from '../ui/Tap.tsx';
import { Bump, Enter } from '../ui/motion.tsx';

export default function Host() {
  const { test } = useLocalSearchParams<{ test?: string }>();
  const [mode, setMode] = useState<Mode>('party');
  const [busy, setBusy] = useState(false);

  const create = async (fakes = Number(test) || 0) => {
    const profile = await loadProfile();
    if (!profile) return router.replace('/profile');
    setBusy(true);
    try {
      const game = TESTING && fakes
        ? createTestRoom(profile.name, profile.avatar, mode, mode === 'duos' ? 1 : fakes)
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
    <Screen
      back
      title={t('Host a game')}
      style={{ gap: 12, paddingTop: 18 }}
      footer={
        <View style={{ gap: 8 }}>
          {/* Only in test builds, so one person can try a whole game. */}
          {TESTING && !test && <Button title="Play with fake players" kind="secondary" small onPress={() => create(3)} busy={busy} />}
          <Button title={t('Create room')} onPress={() => create()} busy={busy} />
        </View>
      }
    >
      <ModeCard from={-1} label={t('Party')} sub={t('3 to 8 players')} icons={['trex', 'flamingo', 'panda', 'robot']} on={mode === 'party'} onPress={() => setMode('party')} />
      <ModeCard from={1} label={t('Duos')} sub={t('2 players')} icons={['cat', 'shark']} on={mode === 'duos'} onPress={() => setMode('duos')} />
    </Screen>
  );
}

/** One of the two big choices; together they fill the screen. */
function ModeCard({ from, label, sub, icons, on, onPress }: { /** The side it slides in from: -1 left, 1 right. */ from: number; label: string; sub: string; icons: string[]; on: boolean; onPress: () => void }) {
  const { width, height } = useWindowDimensions();
  const face = Math.min((Math.min(width, MAX_W) - 2 * GUTTER - 60) / 4, height * 0.1, 92);
  return (
    <Enter x={from * width} delay={from > 0 ? 90 : 0} style={{ flex: 1, maxHeight: 340 }}>
      <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: on }} squeeze={0.97} style={{ flex: 1 }}>
        <Plate ring={on ? C.action : undefined} style={{ flex: 1 }} inner={{ alignItems: 'center', justifyContent: 'center', gap: 10, padding: 10 }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {icons.map((k, i) => (
              // The icons jump one after the other when this one is chosen.
              <Bump key={k} on={on} delay={i * 70}>
                <Avatar avatar={{ emoji: '', face: k, color: AVATAR_COLORS[(i * 2 + 2) % AVATAR_COLORS.length]! }} size={face} />
              </Bump>
            ))}
          </View>
          <View style={{ alignItems: 'center' }}>
            {on && (
              <View style={{ position: 'absolute', right: -42, top: 2 }}>
                <Badge name="tick" face={C.action} size={32} />
              </View>
            )}
            <Txt f="l" size={32} c={on ? C.link : C.ink} center lines={1}>
              {label}
            </Txt>
            <Txt size={17} c={C.dim} center lines={1}>
              {sub}
            </Txt>
          </View>
        </Plate>
      </Tap>
    </Enter>
  );
}
