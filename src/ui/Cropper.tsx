import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Modal, View, type GestureResponderEvent } from 'react-native';
import { Image } from 'expo-image';
import { t } from '../i18n/index.ts';
import { cropPhoto, openPhoto, type OpenPhoto } from '../backend/customDecks.ts';
import { Button } from './Button.tsx';
import { BarLink, Screen } from './Screen.tsx';
import { Chip } from './Segmented.tsx';
import { Txt } from './Txt.tsx';
import { WHOLE, boxOf, dragBox, gripAt, type Box, type Grip } from './crop.ts';
import { C } from './theme.ts';

/** The shape of the picture area on a game card, width / height. */
const CARD_SHAPE = 0.72;
/** Smallest crop, and how close a touch must be to a corner to grab it, in points. */
const MIN = 56;
const REACH = 40;
/** Room around the photo so the corners are easy to grab at its edges. */
const EDGE = 16;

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
      onDone(await cropPhoto(photo, box), box);
    } catch {
      Alert.alert(t('Could not read the photo.'));
      setBusy(false);
    }
  };

  const shapes: { label: string; box: Box }[] = photo
    ? [
        { label: t('Fill the card'), box: boxOf(CARD_SHAPE, photo.width / photo.height) },
        { label: t('Square'), box: boxOf(1, photo.width / photo.height) },
        { label: t('Whole photo'), box: WHOLE },
      ]
    : [];
  const same = (b: Box) => Math.abs(b.w - box.w) + Math.abs(b.h - box.h) < 0.004;

  const x = left + box.x * w;
  const y = top + box.y * h;
  const bw = box.w * w;
  const bh = box.h * h;
  const shade = { position: 'absolute', backgroundColor: 'rgba(3,27,33,0.72)' } as const;
  const corner = { position: 'absolute', width: 26, height: 26, borderColor: C.gold } as const;
  return (
    <Modal visible animationType="slide" presentationStyle="fullScreen" onRequestClose={onClose}>
      <Screen
        left={<BarLink title={t('Cancel')} onPress={onClose} />}
        right={t('Crop photo')}
        style={{ padding: 0, paddingBottom: 0, gap: 8 }}
        footer={<Button title={t('Use this crop')} cut={['bl', 'br']} onPress={done} busy={busy} disabled={!photo} />}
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
              <ActivityIndicator color={C.gold} />
            ) : (
              <>
                <Image source={{ uri: photo.uri }} style={{ position: 'absolute', left, top, width: w, height: h }} contentFit="fill" />
                <View style={{ ...shade, left, top, width: w, height: y - top }} />
                <View style={{ ...shade, left, top: y + bh, width: w, height: top + h - y - bh }} />
                <View style={{ ...shade, left, top: y, width: x - left, height: bh }} />
                <View style={{ ...shade, left: x + bw, top: y, width: left + w - x - bw, height: bh }} />
                <View style={{ position: 'absolute', left: x, top: y, width: bw, height: bh, borderWidth: 2, borderColor: C.text }} />
                <View style={{ ...corner, left: x - 4, top: y - 4, borderLeftWidth: 6, borderTopWidth: 6 }} />
                <View style={{ ...corner, left: x + bw - 22, top: y - 4, borderRightWidth: 6, borderTopWidth: 6 }} />
                <View style={{ ...corner, left: x - 4, top: y + bh - 22, borderLeftWidth: 6, borderBottomWidth: 6 }} />
                <View style={{ ...corner, left: x + bw - 22, top: y + bh - 22, borderRightWidth: 6, borderBottomWidth: 6 }} />
              </>
            )}
          </View>
        </View>
        <Txt c={C.dim} center>
          {t('Drag a corner to resize. Drag the middle to move.')}
        </Txt>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center', paddingHorizontal: 8 }}>
          {shapes.map((s) => (
            <Chip key={s.label} label={s.label} on={same(s.box)} onPress={() => setBox(s.box)} />
          ))}
        </View>
      </Screen>
    </Modal>
  );
}
