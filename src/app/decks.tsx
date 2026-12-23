import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { deleteCustomDeck, listCustomDecks, type SavedDeck } from '../backend/customDecks.ts';
import { canMakeCustomDecks, useOwnership } from '../backend/purchases.ts';
import { deleteOwnPack, listOwnPacks, type OwnPack } from '../backend/ownPacks.ts';
import { customDecks, optionArt } from '../game/content.ts';
import { Button } from '../ui/Button.tsx';
import { Cover } from '../ui/Cover.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C, F } from '../ui/theme.ts';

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
    Alert.alert(t('Delete "{name}"?', { name: d.name }), t('This removes the deck from this phone.'), [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Delete'), style: 'destructive', onPress: () => deleteCustomDeck(d.id).then(() => listCustomDecks().then(setDecks)) },
    ]);

  const removePack = (p: OwnPack) =>
    Alert.alert(t('Delete "{name}"?', { name: p.name }), t('This removes the pack from this phone.'), [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Delete'), style: 'destructive', onPress: () => deleteOwnPack(p.id).then(() => listOwnPacks().then(setPacks)) },
    ]);
  const { width } = useWindowDimensions();
  const w = Math.floor((Math.min(width, 520) - 40 - 20) / 3);

  return (
    <Screen scroll style={{ gap: 14 }}>
      <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel={t('Back')}>
        <Ionicons name="chevron-back" size={28} color={C.dim} />
      </Pressable>
      <Text style={{ color: C.text, fontSize: 30, fontFamily: F.display }}>{t('Your packs')}</Text>
      <Text style={{ color: C.dim }}>{t('Mix any of our pictures into a pack of your own. Free, and everyone in the room can play it.')}</Text>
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
              />
            ))}
          </View>
          <Text style={{ color: C.dim, fontSize: 13 }}>{t('Tap a pack to edit it. Hold to delete it.')}</Text>
        </>
      )}
      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 20, marginTop: 12 }}>{t('Photo decks')}</Text>
      <Text style={{ color: C.dim }}>{t("Make a deck from your own photos: inside jokes, your friends' faces, your favorite spots. Turn it on in the lobby to play it.")}</Text>

      {!canMakeCustomDecks(owned) ? (
        <View style={{ backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 10, borderWidth: 2, borderColor: C.accent }}>
          <Text style={{ color: C.accent, fontFamily: F.display, letterSpacing: 2 }}>{t('4CAST+')}</Text>
          <Text style={{ color: C.text, fontSize: 18, fontFamily: F.heavy }}>{t('Custom photo decks come with 4cast+.')}</Text>
          <Button title={t('See 4cast+')} onPress={() => router.push('/shop')} />
        </View>
      ) : (
        <Button title={t('New deck')} onPress={() => router.push('/deck-edit')} />
      )}

      {decks.map((d) => (
        <Pressable
          key={d.id}
          onPress={() => canMakeCustomDecks(owned) && router.push({ pathname: '/deck-edit', params: { id: d.id } })}
          onLongPress={() => remove(d)}
          style={{ backgroundColor: C.card, borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}
        >
          <View style={{ width: 56, height: 56, flexDirection: 'row', flexWrap: 'wrap', borderRadius: 10, overflow: 'hidden' }}>
            {(thumbs.get(d.id) ?? []).map((uri, i) => (
              <Image key={i} source={{ uri }} style={{ width: 28, height: 28 }} contentFit="cover" />
            ))}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: C.text, fontSize: 17, fontFamily: F.display }}>{d.name}</Text>
            <Text style={{ color: C.dim }}>
              {t('{n} photos', { n: d.items.length })} · {d.shared ? t('works in online rooms') : t('this phone only')}
            </Text>
          </View>
          <Pressable onPress={() => remove(d)} hitSlop={10} accessibilityLabel={t('Delete "{name}"?', { name: d.name })}>
            <Ionicons name="trash-outline" size={22} color={C.dim} />
          </Pressable>
        </Pressable>
      ))}
    </Screen>
  );
}
