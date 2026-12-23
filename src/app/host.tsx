import { t } from '../i18n/index.ts';
import { useState } from 'react';
import { Alert, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { Mode } from '../game/types.ts';
import { createOnline } from '../backend/online.ts';
import { createPractice } from '../backend/practice.ts';
import { loadProfile, setGame } from '../backend/store.ts';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Segmented } from '../ui/Segmented.tsx';
import { MAX_W } from '../ui/theme.ts';
import { Txt, fitSize } from '../ui/Txt.tsx';

export default function Host() {
  const { practice } = useLocalSearchParams<{ practice?: string }>();
  const isPractice = practice === '1';
  const [mode, setMode] = useState<Mode>('party');
  const [bots, setBots] = useState(3);
  const [busy, setBusy] = useState(false);
  const { width } = useWindowDimensions();
  const title = isPractice ? t('Practice with bots') : t('Host a game');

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
    <Screen back style={{ gap: 14 }} footer={<Button title={isPractice ? t('Start practice') : t('Create room')} cut={['bl', 'br']} onPress={create} busy={busy} />}>
      <Txt f="l" size={fitSize(title, Math.min(width, MAX_W) - 30, 1, 42)} center lines={1} style={{ marginVertical: 8 }}>
        {title}
      </Txt>
      <Txt size={25} shadow>
        {t('Mode')}
      </Txt>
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
          <Txt size={25} shadow>
            {t('Bots')}
          </Txt>
          <Segmented
            value={bots}
            onChange={setBots}
            options={[2, 3, 5, 7].map((n) => ({ value: n, label: String(n), sub: t('{n} players', { n: n + 1 }) }))}
          />
        </>
      )}
    </Screen>
  );
}
