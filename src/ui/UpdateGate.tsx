import { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';
import Constants from 'expo-constants';
import { t } from '../i18n/index.ts';
import { minVersion } from '../backend/online.ts';
import { storeUrl } from '../config.ts';
import { olderThan } from '../game/version.ts';
import { Button } from './Button.tsx';
import { Logo } from './Logo.tsx';
import { Screen } from './Screen.tsx';
import { Txt } from './Txt.tsx';
import { open } from './links.ts';

/** True once the server says this version is too old to play with (supabase/min_version.sql). */
export function useOutdated(on: boolean): boolean {
  const [old, setOld] = useState(false);
  useEffect(() => {
    // Without a store page there is nowhere to update from.
    if (!on || !storeUrl) return;
    const check = () => minVersion().then((min) => setOld(!!min && olderThan(Constants.expoConfig?.version ?? '', min)));
    check();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') check();
    });
    return () => sub.remove();
  }, [on]);
  return old;
}

/** Instead of the app, when it is too old to play with everyone else. */
export function UpdateScreen() {
  return (
    <Screen bar={false} style={{ justifyContent: 'center', gap: 16 }} footer={<Button title={t('Update 4cast')} onPress={() => open(storeUrl)} />}>
      <View style={{ alignItems: 'center' }}>
        <Logo size={120} />
      </View>
      <Txt f="l" size={40} center>
        {t('Time to update')}
      </Txt>
      <Txt center>{t('There is a new 4cast. Get it to keep playing with your friends.')}</Txt>
    </Screen>
  );
}
