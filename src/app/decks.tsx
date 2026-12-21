import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { deleteCustomDeck, listCustomDecks, type SavedDeck } from '../backend/customDecks.ts';
import { canMakeCustomDecks, useOwnership } from '../backend/purchases.ts';
import { customDecks } from '../game/content.ts';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C } from '../ui/theme.ts';

/** Your custom photo decks (4cast+). */
export default function Decks() {
  const owned = useOwnership();
  const [decks, setDecks] = useState<SavedDeck[]>([]);
  useFocusEffect(
    useCallback(() => {
      listCustomDecks().then(setDecks);
    }, []),
  );
  const thumbs = new Map(customDecks().map((d) => [d.id, d.items.slice(0, 4).map((i) => i[2])]));

  const remove = (d: SavedDeck) =>
    Alert.alert(`Delete "${d.name}"?`, 'This removes the deck from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCustomDeck(d.id).then(() => listCustomDecks().then(setDecks)) },
    ]);

  return (
    <Screen scroll style={{ gap: 14 }}>
      <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Back">
        <Ionicons name="chevron-back" size={28} color={C.dim} />
      </Pressable>
      <Text style={{ color: C.text, fontSize: 30, fontWeight: '900' }}>Your decks</Text>
      <Text style={{ color: C.dim }}>{"Make a deck from your own photos: inside jokes, your friends' faces, your favorite spots. Turn it on in the lobby to play it."}</Text>

      {!canMakeCustomDecks(owned) ? (
        <View style={{ backgroundColor: C.card, borderRadius: 18, padding: 16, gap: 10, borderWidth: 2, borderColor: C.accent }}>
          <Text style={{ color: C.accent, fontWeight: '900', letterSpacing: 2 }}>4CAST+</Text>
          <Text style={{ color: C.text, fontSize: 18, fontWeight: '800' }}>Custom photo decks come with 4cast+.</Text>
          <Button title="See 4cast+" onPress={() => router.push('/shop')} />
        </View>
      ) : (
        <Button title="New deck" onPress={() => router.push('/deck-edit')} />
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
            <Text style={{ color: C.text, fontSize: 17, fontWeight: '900' }}>{d.name}</Text>
            <Text style={{ color: C.dim }}>
              {d.items.length} photos · {d.shared ? 'works in online rooms' : 'this phone only'}
            </Text>
          </View>
          <Pressable onPress={() => remove(d)} hitSlop={10} accessibilityLabel={`Delete ${d.name}`}>
            <Ionicons name="trash-outline" size={22} color={C.dim} />
          </Pressable>
        </Pressable>
      ))}
    </Screen>
  );
}
