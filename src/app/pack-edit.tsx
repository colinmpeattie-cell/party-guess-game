import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { listOwnPacks, saveOwnPack } from '../backend/ownPacks.ts';
import { canWriteQuestions, ownsPack, useOwnership } from '../backend/purchases.ts';
import { OWN_PACK_MIN, packOfDeck } from '../game/content.ts';
import { allClean } from '../ui/clean.ts';
import { AskEditor } from '../ui/AskEditor.tsx';
import { Button } from '../ui/Button.tsx';
import { Field } from '../ui/Field.tsx';
import { OptionBrowser, deckKeys } from '../ui/OptionBrowser.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C } from '../ui/theme.ts';
import { Bump } from '../ui/motion.tsx';

/** Build a pack from our own pictures. Free; pictures from paid packs need that pack, and writing your own questions is a paid extra. */
export default function PackEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const owned = useOwnership();
  const [name, setName] = useState('');
  const [items, setItems] = useState<string[]>([]);
  const [asks, setAsks] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    listOwnPacks().then((all) => {
      const p = all.find((x) => x.id === id);
      if (!p) return;
      setName(p.name);
      setItems(p.items);
      setAsks(p.asks ?? []);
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
    if (!allClean([name, ...asks])) return;
    setBusy(true);
    await saveOwnPack(name, items, asks, id);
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
      <AskEditor asks={asks} onChange={setAsks} locked={!canWriteQuestions(owned)} />
      <Txt size={25} shadow>
        {t('Pictures')}
      </Txt>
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
