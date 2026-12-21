import { t } from '../i18n/index.ts';
import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { Mode } from '../game/types.ts';
import { createOnline } from '../backend/online.ts';
import { createPractice } from '../backend/practice.ts';
import { loadProfile, setGame } from '../backend/store.ts';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Segmented } from '../ui/Segmented.tsx';
import { C, F } from '../ui/theme.ts';

export default function Host() {
  const { practice } = useLocalSearchParams<{ practice?: string }>();
  const isPractice = practice === '1';
  const [mode, setMode] = useState<Mode>('party');
  const [bots, setBots] = useState(3);
  const [busy, setBusy] = useState(false);

  const create = async () => {
    const profile = await loadProfile();
    if (!profile) return router.replace('/profile');
    setBusy(true);
    try {
      const game = isPractice
        ? createPractice(profile.name, profile.avatar, mode, mode === 'duos' ? 1 : bots)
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
    <Screen style={{ gap: 18 }}>
      <Text style={{ color: C.text, fontSize: 30, fontFamily: F.display }}>{isPractice ? t('Practice with bots') : t('Host a game')}</Text>
      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5 }}>{t('MODE')}</Text>
      <Segmented
        value={mode}
        onChange={setMode}
        options={[
          { value: 'party', label: t('Party'), sub: t('3 to 8 players') },
          { value: 'duos', label: t('Duos'), sub: t('2 players') },
        ]}
      />
      {isPractice && mode === 'party' && (
        <>
          <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5 }}>{t('BOTS')}</Text>
          <Segmented
            value={bots}
            onChange={setBots}
            options={[2, 3, 5, 7].map((n) => ({ value: n, label: String(n), sub: t('{n} players', { n: n + 1 }) }))}
          />
        </>
      )}
      <View style={{ flex: 1 }} />
      <Button title={isPractice ? t('Start practice') : t('Create room')} onPress={create} busy={busy} />
      <Button title={t('Back')} kind="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
