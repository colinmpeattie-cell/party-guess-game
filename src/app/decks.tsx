import { t } from '../i18n/index.ts';
import { useCallback, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { deleteCustomDeck, listCustomDecks, type SavedDeck } from '../backend/customDecks.ts';
import { canMakeCustomDecks, useOwnership } from '../backend/purchases.ts';
import { deleteOwnPack, listOwnPacks, type OwnPack } from '../backend/ownPacks.ts';
import { customDecks, optionArt } from '../game/content.ts';
import { Badge } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Cover } from '../ui/Cover.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';

/** Packs built from our pictures (free) and custom photo decks (4cast+). */
export default function Decks() {
  const owned = useOwnership();
  const [decks, setDecks] = useState<SavedDeck[]>([]);
  const [packs, setPacks] = useState<OwnPack[]>([]);
  useFocusEffect(
    useCallback(() => {
      listCustomDecks().then(setDecks);
      listOwnPacks().then(setPacks);
    }, []),
  );
  const thumbs = new Map(customDecks().map((d) => [d.id, d.items.slice(0, 4).map((i) => i[2])]));

  const remove = (d: SavedDeck) =>
    Alert.alert(t('Delete "{name}"?', { name: d.name }), d.key ? t('This removes the deck from this phone and its photos from our server.') : t('This removes the deck from this phone.'), [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Delete'), style: 'destructive', onPress: () => deleteCustomDeck(d.id).then(() => listCustomDecks().then(setDecks)) },
    ]);

  const removePack = (p: OwnPack) =>
    Alert.alert(t('Delete "{name}"?', { name: p.name }), t('This removes the pack from this phone.'), [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Delete'), style: 'destructive', onPress: () => deleteOwnPack(p.id).then(() => listOwnPacks().then(setPacks)) },
    ]);
  const { width } = useWindowDimensions();
  const w = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 20) / 3);

  return (
    <Screen scroll back style={{ gap: 12 }}>
      <Txt f="m" size={34} center>
        {t('Your packs')}
      </Txt>
      <Txt c={C.dim}>{t('Mix any of our pictures into a pack of your own. Free, and everyone in the room can play it.')}</Txt>
      <Button title={t('Build a pack')} onPress={() => router.push('/pack-edit')} />
      {packs.length > 0 && (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {packs.map((p, i) => (
              <Cover
                key={p.id}
                title={p.name}
                art={optionArt(p.items[0] ?? '')}
                slot={i}
                width={w}
                onPress={() => router.push({ pathname: '/pack-edit', params: { id: p.id } })}
                onLongPress={() => removePack(p)}
                order={i}
              />
            ))}
          </View>
          <Txt c={C.dim}>{t('Tap a pack to edit it. Hold to delete it.')}</Txt>
        </>
      )}
      <Txt f="m" size={34} center style={{ marginTop: 14 }}>
        {t('Photo decks')}
      </Txt>
      <Txt c={C.dim}>{t("Make a deck from your own photos: inside jokes, your friends' faces, your favorite spots. Turn it on in the lobby to play it.")}</Txt>

      {!canMakeCustomDecks(owned) ? (
        <Plate cut={['tl', 'br']} inner={{ padding: 14, gap: 10 }}>
          <Txt size={23} center>
            {t('Custom photo decks come with 4cast+.')}
          </Txt>
          <Button title={t('See 4cast+')} kind="amber" onPress={() => router.push('/shop')} />
        </Plate>
      ) : (
        <Button title={t('New deck')} kind="secondary" onPress={() => router.push('/deck-edit')} />
      )}

      {decks.map((d) => (
        <Tap key={d.id} onPress={() => canMakeCustomDecks(owned) && router.push({ pathname: '/deck-edit', params: { id: d.id } })} onLongPress={() => remove(d)}>
          <Plate cut={['tl', 'br']} inner={{ padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ width: 68, height: 68, flexDirection: 'row', flexWrap: 'wrap', borderWidth: 4, borderColor: C.text }}>
              {(thumbs.get(d.id) ?? []).map((uri, i) => (
                <Image key={i} source={{ uri }} style={{ width: 30, height: 30 }} contentFit="cover" />
              ))}
            </View>
            <View style={{ flex: 1, gap: 3 }}>
              <Txt size={25} lines={1}>
                {d.name}
              </Txt>
              <Txt size={18} c={C.dim}>
                {t('{n} photos', { n: d.items.length })} · {d.shared ? t('works in online rooms') : t('this phone only')}
              </Txt>
            </View>
            <Tap onPress={() => remove(d)} hitSlop={10} accessibilityLabel={t('Delete "{name}"?', { name: d.name })}>
              <Badge name="cross" face={C.pink} size={30} />
            </Tap>
          </Plate>
        </Tap>
      ))}
    </Screen>
  );
}
