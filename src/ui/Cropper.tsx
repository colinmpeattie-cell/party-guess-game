import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, View, type GestureResponderEvent } from 'react-native';
import { Image } from 'expo-image';
import { t } from '../i18n/index.ts';
import { checkPhoto } from '../backend/photoCheck.ts';
import { cropPhoto, openPhoto, type OpenPhoto } from '../backend/customDecks.ts';
import { Button } from './Button.tsx';
import { BarLink, Screen } from './Screen.tsx';
import { Segmented } from './Segmented.tsx';
import { Txt } from './Txt.tsx';
import { WHOLE, boxOf, dragBox, gripAt, type Box, type Grip } from './crop.ts';
import { C, GUTTER } from './theme.ts';

/**
 * The shape of a game card, width / height. It runs from about 0.72 to 0.84 on phones with a
 * notch or island, and a photo within 12% of a card's shape fills it.
 */
const CARD_SHAPE = 0.78;
/** Smallest crop, and how close a touch must be to a corner to grab it, in points. */
const MIN = 56;
const REACH = 40;
/** Room around the photo so the corners are easy to grab at its edges. */
const EDGE = 20;
/** The square handle on each corner. */
const KNOB = 24;

/** Full-screen photo crop: drag a corner to resize, drag the middle to move. */
export function Cropper({ uri, start, onDone, onClose }: { uri: string; start?: Box; onDone: (uri: string, box: Box) => void; onClose: () => void }) {
  const [photo, setPhoto] = useState<OpenPhoto | null>(null);
  const [area, setArea] = useState({ w: 0, h: 0 });
  const [box, setBox] = useState<Box>(start ?? WHOLE);
  const [busy, setBusy] = useState(false);
  const drag = useRef<{ grip: Grip; from: Box; x: number; y: number } | null>(null);

  useEffect(() => {
    let live = true;
    openPhoto(uri).then(
      (p) => live && setPhoto(p),
      () => {
        if (!live) return;
        Alert.alert(t('Could not read the photo.'));
        onClose();
      },
    );
    return () => {
      live = false;
    };
    // Only when another photo is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uri]);

  const scale = photo && area.w > 0 ? Math.min((area.w - EDGE * 2) / photo.width, (area.h - EDGE * 2) / photo.height) : 0;
  const w = photo ? photo.width * scale : 0;
  const h = photo ? photo.height * scale : 0;
  const left = (area.w - w) / 2;
  const top = (area.h - h) / 2;

  const grab = (e: GestureResponderEvent) => {
    const { locationX, locationY, pageX, pageY } = e.nativeEvent;
    drag.current = { grip: gripAt(box, locationX - left, locationY - top, w, h, REACH), from: box, x: pageX, y: pageY };
  };
  const move = (e: GestureResponderEvent) => {
    const d = drag.current;
    if (!d || !w || !h) return;
    setBox(dragBox(d.from, d.grip, (e.nativeEvent.pageX - d.x) / w, (e.nativeEvent.pageY - d.y) / h, Math.min(1, MIN / w), Math.min(1, MIN / h)));
  };

  const done = async () => {
    if (!photo) return;
    setBusy(true);
    try {
      const cropped = await cropPhoto(photo, box);
      // Again, because a small part of a photo can show what the whole one didn't.
      await checkPhoto(cropped);
      onDone(cropped, box);
    } catch (e) {
      Alert.alert(t('This photo can’t be added'), t((e as Error).message));
      setBusy(false);
    }
  };

  const shape = photo ? photo.width / photo.height : 1;
  const shapes: Record<'card' | 'square' | 'whole', Box> = { card: boxOf(CARD_SHAPE, shape), square: boxOf(1, shape), whole: WHOLE };
  const same = (b: Box) => Math.abs(b.w - box.w) + Math.abs(b.h - box.h) < 0.004;
  // Whole first: on a photo that already has one of the other shapes, they are the same crop.
  const current = (['whole', 'card', 'square'] as const).find((k) => same(shapes[k]));

  const x = left + box.x * w;
  const y = top + box.y * h;
  const bw = box.w * w;
  const bh = box.h * h;
  const shade = { position: 'absolute', backgroundColor: C.ink, opacity: 0.65 } as const;
  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <Screen
        left={<BarLink title={t('Cancel')} onPress={onClose} />}
        title={t('Crop')}
        style={{ paddingHorizontal: 0, gap: 12 }}
        footer={<Button title={t('Use this crop')} onPress={done} busy={busy} disabled={!photo} />}
      >
        <View
          testID="crop-area"
          style={{ flex: 1, overflow: 'hidden' }}
          onLayout={(e) => setArea({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
          onStartShouldSetResponder={() => !!photo && !busy}
          onResponderTerminationRequest={() => false}
          onResponderGrant={grab}
          onResponderMove={move}
        >
          {/* Touches must land on the area itself, so positions are measured from its corner. */}
          <View pointerEvents="none" style={{ flex: 1, justifyContent: 'center' }}>
            {!photo || !w ? (
              <ActivityIndicator color={C.ink} />
            ) : (
              <>
                <Image source={{ uri: photo.uri }} style={{ position: 'absolute', left, top, width: w, height: h }} contentFit="fill" />
                <View style={{ ...shade, left, top, width: w, height: y - top }} />
                <View style={{ ...shade, left, top: y + bh, width: w, height: top + h - y - bh }} />
                <View style={{ ...shade, left, top: y, width: x - left, height: bh }} />
                <View style={{ ...shade, left: x + bw, top: y, width: left + w - x - bw, height: bh }} />
                <View style={{ position: 'absolute', left: x, top: y, width: bw, height: bh, borderWidth: 3, borderColor: C.surface }} />
                {[x, x + bw].map((cx) =>
                  [y, y + bh].map((cy) => (
                    <View key={`${cx === x}-${cy === y}`} style={{ position: 'absolute', left: cx - KNOB / 2, top: cy - KNOB / 2, width: KNOB, height: KNOB, backgroundColor: C.pop, borderWidth: 3, borderColor: C.ink }} />
                  )),
                )}
              </>
            )}
          </View>
        </View>
        <Txt size={15} c={C.dim} center style={{ paddingHorizontal: GUTTER }}>
          {t('Drag a corner to resize. Drag the middle to move.')}
        </Txt>
        <View style={{ paddingHorizontal: GUTTER }}>
          <Segmented
            value={current ?? 'free'}
            disabled={!photo || busy}
            onChange={(k) => k !== 'free' && setBox(shapes[k])}
            options={[
              { value: 'card' as 'card' | 'square' | 'whole' | 'free', label: t('Card') },
              { value: 'square', label: t('Square') },
              { value: 'whole', label: t('Whole') },
            ]}
          />
        </View>
      </Screen>
    </Modal>
  );
}
