import { t } from '../i18n/index.ts';
import { useState } from 'react';
import { Alert } from 'react-native';
import { saveOptionsOff } from '../backend/store.ts';
import { MIN_ON, canTurnOff, getOptionsOff } from '../game/content.ts';
import { Button } from '../ui/Button.tsx';
import { OptionBrowser, deckKeys } from '../ui/OptionBrowser.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C } from '../ui/theme.ts';

/** Settings: switch single options on or off, such as one dog breed. */
export default function Options() {
  const [off, setOff] = useState(getOptionsOff);
  const save = (next: Set<string>) => {
    saveOptionsOff(next);
    setOff(next);
  };
  const tap = (key: string) => {
    if (!off.has(key) && !canTurnOff(key)) {
      Alert.alert(t('Keep at least {n} on', { n: MIN_ON }), t('Every question shows 4 options.'));
      return;
    }
    const next = new Set(off);
    if (!next.delete(key)) next.add(key);
    save(next);
  };
  return (
    <Screen scroll back style={{ gap: 14 }}>
      <Txt f="m" size={34} center>
        {t('Answer options')}
      </Txt>
      <Txt c={C.dim}>{t('Tap an option to turn it off. It stays out of every game you host, except packs you built yourself.')}</Txt>
      <OptionBrowser
        mark={(k) => (off.has(k) ? 'off' : undefined)}
        onTap={tap}
        count={(d) => {
          const n = deckKeys(d).filter((k) => off.has(k)).length;
          return n ? t('{n} off', { n }) : '';
        }}
        footer={(d) =>
          deckKeys(d).some((k) => off.has(k)) && (
            <Button title={t('Turn all back on')} kind="secondary" onPress={() => save(new Set([...off].filter((k) => !k.startsWith(`${d.id}/`))))} />
          )
        }
      />
    </Screen>
  );
}
