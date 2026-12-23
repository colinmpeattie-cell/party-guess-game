import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { listOwnPacks, saveOwnPack } from '../backend/ownPacks.ts';
import { ownsPack, useOwnership } from '../backend/purchases.ts';
import { OWN_PACK_MIN, packOfDeck } from '../game/content.ts';
import { Button } from '../ui/Button.tsx';
import { OptionBrowser, deckKeys } from '../ui/OptionBrowser.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C, F } from '../ui/theme.ts';

/** Build a pack from our own pictures. Free; pictures from paid packs need that pack. */
export default function PackEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const owned = useOwnership();
  const [name, setName] = useState('');
  const [items, setItems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    listOwnPacks().then((all) => {
      const p = all.find((x) => x.id === id);
      if (!p) return;
      setName(p.name);
      setItems(p.items);
    });
  }, [id]);

  const locked = (deckId: string) => {
    const pack = packOfDeck(deckId);
    return !!pack && !ownsPack(owned, pack);
  };
  const tap = (key: string) => {
    if (items.includes(key)) setItems(items.filter((k) => k !== key));
    else if (locked(key.split('/')[0]!)) router.push('/shop');
    else setItems([...items, key]);
  };
  const save = async () => {
    setBusy(true);
    await saveOwnPack(name, items, id);
    router.back();
  };

  return (
    <Screen scroll style={{ gap: 14 }}>
      <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel={t('Back')}>
        <Ionicons name="chevron-back" size={28} color={C.dim} />
      </Pressable>
      <Text style={{ color: C.text, fontSize: 28, fontFamily: F.display }}>{id ? t('Edit pack') : t('Build a pack')}</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder={t('Pack name')}
        placeholderTextColor={C.dim}
        maxLength={28}
        style={{ backgroundColor: C.card, color: C.text, borderRadius: 12, padding: 14, fontSize: 18, fontFamily: F.bold }}
      />
      <Text style={{ color: C.dim, fontFamily: F.heavy }}>{t('{n} picked · at least {min}', { n: items.length, min: OWN_PACK_MIN })}</Text>
      <Button title={t('Save pack')} onPress={save} busy={busy} disabled={items.length < OWN_PACK_MIN || !name.trim()} />
      <OptionBrowser
        mark={(k) => (items.includes(k) ? 'on' : undefined)}
        onTap={tap}
        locked={locked}
        count={(d) => String(deckKeys(d).filter((k) => items.includes(k)).length || '')}
      />
    </Screen>
  );
}
