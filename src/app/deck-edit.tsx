import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { MAX_PHOTOS, MIN_PHOTOS, listCustomDecks, pickPhoto, saveCustomDeck, type DraftPhoto } from '../backend/customDecks.ts';
import { customDecks } from '../game/content.ts';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C, F } from '../ui/theme.ts';

const input = { backgroundColor: C.card, color: C.text, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10, fontSize: 16, fontFamily: F.bold } as const;

/** Make or edit a custom photo deck. */
export default function DeckEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { width } = useWindowDimensions();
  const tile = Math.floor((Math.min(width, 520) - 40 - 12) / 2);
  const [name, setName] = useState('');
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!id) return;
    listCustomDecks().then((all) => {
      const d = all.find((x) => x.id === id);
      const live = customDecks().find((x) => x.id === id);
      if (!d || !live) return;
      setName(d.name);
      setPhotos(live.items.map((i) => ({ label: i[1], uri: i[2] })));
    });
  }, [id]);

  const add = async () => {
    const uri = await pickPhoto();
    if (uri) setPhotos((p) => [...p, { label: '', uri }]);
  };
  const setLabel = (i: number, label: string) => setPhotos((p) => p.map((x, j) => (j === i ? { ...x, label } : x)));
  const drop = (i: number) => setPhotos((p) => p.filter((_, j) => j !== i));

  const save = async () => {
    setBusy(true);
    try {
      const d = await saveCustomDeck(name, photos, id);
      if (!d.shared) Alert.alert(t('Saved on this phone'), t('We could not upload it, so it works in practice games only for now. Save it again when you are online.'));
      router.back();
    } catch (e) {
      Alert.alert(t('Could not save'), t((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll style={{ gap: 14 }}>
      <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel={t('Back')}>
        <Ionicons name="chevron-back" size={28} color={C.dim} />
      </Pressable>
      <Text style={{ color: C.text, fontSize: 28, fontFamily: F.display }}>{id ? t('Edit deck') : t('New deck')}</Text>
      <TextInput value={name} onChangeText={setName} placeholder={t('Deck name, like Our Friends')} placeholderTextColor={C.dim} maxLength={28} style={input} />
      <Text style={{ color: C.dim, fontFamily: F.heavy }}>
        {t('PHOTOS · {n} of {max} · at least {min}', { n: photos.length, max: MAX_PHOTOS, min: MIN_PHOTOS })}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {photos.map((p, i) => (
          <View key={`${p.uri}-${i}`} style={{ width: tile, gap: 6 }}>
            <View>
              <Image source={{ uri: p.uri }} style={{ width: tile, height: tile, borderRadius: 16 }} contentFit="cover" />
              <Pressable
                onPress={() => drop(i)}
                hitSlop={8}
                accessibilityLabel={t('Remove photo')}
                style={{ position: 'absolute', top: 6, right: 6, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 999, padding: 4 }}
              >
                <Ionicons name="close" size={18} color="#fff" />
              </Pressable>
            </View>
            <TextInput value={p.label} onChangeText={(t) => setLabel(i, t)} placeholder={t('Label')} placeholderTextColor={C.dim} maxLength={24} style={input} />
          </View>
        ))}
        {photos.length < MAX_PHOTOS && (
          <Pressable
            onPress={add}
            accessibilityLabel={t('Add photo')}
            style={{ width: tile, height: tile, borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', borderColor: C.dim, alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Ionicons name="add" size={36} color={C.dim} />
            <Text style={{ color: C.dim, fontFamily: F.heavy }}>{t('Add photo')}</Text>
          </Pressable>
        )}
      </View>
      <Button title={busy ? t('Saving...') : t('Save deck')} onPress={save} busy={busy} disabled={photos.length < MIN_PHOTOS || !name.trim()} />
    </Screen>
  );
}
