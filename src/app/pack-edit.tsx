import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { listOwnPacks, saveOwnPack } from '../backend/ownPacks.ts';
import { ownsPack, useOwnership } from '../backend/purchases.ts';
import { OWN_PACK_MIN, packOfDeck } from '../game/content.ts';
import { Button } from '../ui/Button.tsx';
import { Field } from '../ui/Field.tsx';
import { OptionBrowser, deckKeys } from '../ui/OptionBrowser.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C } from '../ui/theme.ts';
import { Bump } from '../ui/motion.tsx';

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
    <Screen
      scroll
      back
      right={
        <Bump on={items.length}>
          <Txt size={24} c={items.length >= OWN_PACK_MIN ? C.lime : C.gold}>
            {t('{n} picked', { n: items.length })}
          </Txt>
        </Bump>
      }
      style={{ gap: 12 }}
      footer={<Button title={t('Save pack')} cut={['bl', 'br']} onPress={save} busy={busy} disabled={items.length < OWN_PACK_MIN || !name.trim()} />}
    >
      <Txt f="m" size={34} center>
        {id ? t('Edit pack') : t('Build a pack')}
      </Txt>
      <Field value={name} onChangeText={setName} placeholder={t('Pack name')} maxLength={28} big />
      <Txt c={C.dim}>{t('{n} picked · at least {min}', { n: items.length, min: OWN_PACK_MIN })}</Txt>
      <OptionBrowser
        mark={(k) => (items.includes(k) ? 'on' : undefined)}
        onTap={tap}
        locked={locked}
        count={(d) => String(deckKeys(d).filter((k) => items.includes(k)).length || '')}
      />
    </Screen>
  );
}
