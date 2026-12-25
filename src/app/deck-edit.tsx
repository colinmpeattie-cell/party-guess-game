import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { Alert, View, useWindowDimensions } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { goBack } from '../ui/grow.tsx';
import { MAX_PHOTOS, MIN_PHOTOS, listCustomDecks, pickPhoto, saveCustomDeck, type DraftPhoto } from '../backend/customDecks.ts';
import { checkPhoto } from '../backend/photoCheck.ts';
import { customDecks } from '../game/content.ts';
import { allClean } from '../ui/clean.ts';
import { AskEditor } from '../ui/AskEditor.tsx';
import { Badge, Icon } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Cropper } from '../ui/Cropper.tsx';
import { Field } from '../ui/Field.tsx';
import { Photo } from '../ui/OptionCard.tsx';
import { Rules, useOwnContent } from '../ui/Rules.tsx';
import { Screen } from '../ui/Screen.tsx';
import { UndoBar } from '../ui/UndoBar.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';

/** Make or edit a custom photo deck. */
export default function DeckEdit() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { width } = useWindowDimensions();
  const tile = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 12) / 2);
  const [name, setName] = useState('');
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [dropped, setDropped] = useState<{ photo: DraftPhoto; at: number } | null>(null);
  const [asks, setAsks] = useState<string[]>([]);
  const [cropping, setCropping] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [access, agree] = useOwnContent();

  useEffect(() => {
    if (!id) return;
    listCustomDecks().then((all) => {
      const d = all.find((x) => x.id === id);
      const live = customDecks().find((x) => x.id === id);
      if (!d || !live) return;
      setName(d.name);
      setAsks(d.asks ?? []);
      setPhotos(live.items.map((i) => ({ label: i[1], uri: i[2] })));
    });
  }, [id]);

  const add = async () => {
    try {
      const uri = await pickPhoto();
      if (!uri) return;
      await checkPhoto(uri);
      setPhotos((p) => [...p, { label: '', uri }]);
    } catch (e) {
      Alert.alert(t('This photo can’t be added'), t((e as Error).message));
    }
  };
  const setLabel = (i: number, label: string) => setPhotos((p) => p.map((x, j) => (j === i ? { ...x, label } : x)));
  const drop = (i: number) => {
    setDropped({ photo: photos[i]!, at: i });
    setPhotos((p) => p.filter((_, j) => j !== i));
  };
  const undo = () => {
    if (dropped) setPhotos((p) => [...p.slice(0, dropped.at), dropped.photo, ...p.slice(dropped.at)]);
    setDropped(null);
  };

  const save = async () => {
    if (!allClean([name, ...photos.map((p) => p.label), ...asks])) return;
    setBusy(true);
    try {
      const d = await saveCustomDeck(name, photos, asks, id);
      if (!d.shared) Alert.alert(t('Saved on this phone'), t('We could not upload it, so you can’t play it yet. Save it again when you are online.'));
      goBack();
    } catch (e) {
      Alert.alert(t('Could not save'), t((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  if (access !== 'ok') {
    return (
      <Screen scroll back>
        <Rules access={access} onAgree={agree} />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      back
      title={id ? t('Edit deck') : t('New deck')}
      right={`${photos.length}/${MAX_PHOTOS}`}
      style={{ gap: 12 }}
      footer={
        <>
          {dropped && photos.length < MAX_PHOTOS && <UndoBar key={`${dropped.photo.uri}-${dropped.at}`} text={t('Photo removed')} onUndo={undo} onGone={() => setDropped(null)} />}
          <Button title={busy ? t('Saving...') : t('Save deck')} onPress={save} busy={busy} disabled={photos.length < MIN_PHOTOS || !name.trim()} />
        </>
      }
    >
      <Field value={name} onChangeText={setName} placeholder={t('Deck name')} maxLength={28} big />
      <AskEditor asks={asks} onChange={setAsks} />
      <Txt f="m" size={20}>
        {t('Photos')}
      </Txt>
      <Txt c={C.dim}>{t('{n} picked · at least {min}', { n: photos.length, min: MIN_PHOTOS })}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {photos.map((p, i) => (
          <View key={`${p.uri}-${i}`} style={{ width: tile, gap: 8 }}>
            <View>
              <Tap onPress={() => setCropping(i)} accessibilityRole="button" accessibilityLabel={t('Crop photo')} style={{ width: tile, height: tile, overflow: 'hidden' }}>
                <Photo uri={p.uri} />
                <View style={{ position: 'absolute', left: 8, bottom: 8, backgroundColor: C.surface, paddingHorizontal: 12, paddingVertical: 4 }}>
                  <Txt f="m" size={15} c={C.ink}>
                    {t('Crop')}
                  </Txt>
                </View>
              </Tap>
              <Tap
                onPress={() => drop(i)}
                hitSlop={8}
                accessibilityLabel={t('Remove photo')}
                style={{ position: 'absolute', top: 8, right: 8 }}
              >
                <Badge name="cross" size={32} />
              </Tap>
            </View>
            <Field value={p.label} onChangeText={(v) => setLabel(i, v)} placeholder={t('Label')} maxLength={24} />
          </View>
        ))}
        {photos.length < MAX_PHOTOS && (
          <Tap
            onPress={add}
            accessibilityLabel={t('Add photo')}
            style={{ width: tile, height: tile, borderWidth: 2, borderStyle: 'dashed', borderColor: C.dim, alignItems: 'center', justifyContent: 'center', gap: 8 }}
          >
            <Icon name="plus" size={36} c={C.dim} />
            <Txt c={C.dim}>{t('Add photo')}</Txt>
          </Tap>
        )}
      </View>
      {cropping !== null && photos[cropping] && (
        <Cropper
          uri={photos[cropping].full ?? photos[cropping].uri}
          start={photos[cropping].box}
          onClose={() => setCropping(null)}
          onDone={(uri, box) => {
            setPhotos((all) => all.map((x, j) => (j === cropping ? { ...x, uri, box, full: x.full ?? x.uri } : x)));
            setCropping(null);
          }}
        />
      )}
    </Screen>
  );
}
