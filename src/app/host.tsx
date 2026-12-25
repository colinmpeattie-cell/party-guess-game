import { t } from '../i18n/index.ts';
import { useEffect, useRef, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { goBack } from '../ui/grow.tsx';
import type { Mode } from '../game/types.ts';
import { asksQuestions, gameFrom } from '../games/list.ts';
import { createOnline } from '../backend/online.ts';
import { TESTING, createTestRoom } from '../backend/testRoom.ts';
import { loadProfile, setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Plate } from '../ui/Plate.tsx';
import { RoomSkeleton } from '../ui/RoomSkeleton.tsx';
import { BarLink, Screen } from '../ui/Screen.tsx';
import { AVATAR_COLORS, C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Txt } from '../ui/Txt.tsx';
import { Tap } from '../ui/Tap.tsx';
import { Bump, Enter } from '../ui/motion.tsx';

/** Opens a room. Home already asks who is playing (`mode`), so this only asks when it wasn't told. */
export default function Host() {
  const { test, mode: asked, game: named } = useLocalSearchParams<{ test?: string; mode?: string; game?: string }>();
  const which = gameFrom(named);
  const [mode, setMode] = useState<Mode>(asked === 'duos' ? 'duos' : 'party');
  const [busy, setBusy] = useState(false);

  // Only games on the original's engine ask who is playing.
  const known = asked === 'duos' || asked === 'party' || !asksQuestions(which);
  const here = `/host?game=${which}${asked ? `&mode=${asked}` : ''}`;
  const left = useRef(false);
  const create = async (fakes = Number(test) || 0) => {
    const profile = await loadProfile();
    if (!profile) return router.replace({ pathname: '/profile', params: { next: here } });
    setBusy(true);
    try {
      const game = TESTING && fakes
        ? createTestRoom(profile.name, profile.avatar, mode, mode === 'duos' ? 1 : fakes, which)
        : await createOnline(profile.name, profile.avatar, mode, which);
      // They went back while the room was being made.
      if (left.current) return void game.leave();
      setGame(game);
      router.replace('/room');
    } catch (e: any) {
      if (left.current) return;
      Alert.alert(t('Could not create the room'), t(e.message ?? String(e)));
      if (known) router.replace('/');
    } finally {
      setBusy(false);
    }
  };

  // Once, as the screen opens.
  const started = useRef(false);
  useEffect(() => {
    left.current = false;
    if (known && !started.current) {
      started.current = true;
      create();
    }
    return () => {
      left.current = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (known) return <RoomSkeleton left={<BarLink title={t('Cancel')} onPress={() => (router.canGoBack() ? goBack() : router.replace('/'))} />} />;

  return (
    <Screen
      back
      title={t('Host a game')}
      style={{ gap: 12, paddingTop: 16 }}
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
        <Plate face={on ? C.pop : C.surface} ring={on ? C.ink : undefined} style={{ flex: 1 }} inner={{ alignItems: 'center', justifyContent: 'center', gap: 12, padding: 12 }}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {icons.map((k, i) => (
              // The icons jump one after the other when this one is chosen.
              <Bump key={k} on={on} delay={i * 70}>
                <Avatar avatar={{ emoji: '', face: k, color: AVATAR_COLORS[(i * 2 + 2) % AVATAR_COLORS.length]! }} size={face} />
              </Bump>
            ))}
          </View>
          <View style={{ alignItems: 'center' }}>
            <Txt f="l" size={32} c={C.ink} center lines={1}>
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
