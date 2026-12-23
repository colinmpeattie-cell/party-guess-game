import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Alert, Pressable, Text } from 'react-native';
import { router } from 'expo-router';
import { saveOptionsOff } from '../backend/store.ts';
import { MIN_ON, canTurnOff, getOptionsOff } from '../game/content.ts';
import { Button } from '../ui/Button.tsx';
import { OptionBrowser, deckKeys } from '../ui/OptionBrowser.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C, F } from '../ui/theme.ts';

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
    <Screen scroll style={{ gap: 14 }}>
      <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel={t('Back')}>
        <Ionicons name="chevron-back" size={28} color={C.dim} />
      </Pressable>
      <Text style={{ color: C.text, fontSize: 30, fontFamily: F.display }}>{t('Answer options')}</Text>
      <Text style={{ color: C.dim }}>{t('Tap an option to turn it off. It stays out of every game you host, except packs you built yourself.')}</Text>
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
