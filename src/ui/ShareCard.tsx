import { t } from '../i18n/index.ts';
import { useRef, useState } from 'react';
import { Alert, Modal, Platform, View, useWindowDimensions, type HostInstance } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { Image } from 'expo-image';
import QRCode from 'react-native-qrcode-svg';
import { storeUrl } from '../config.ts';
import type { RoomState } from '../game/types.ts';
import { bestAtKnowing, knowsPct, standings } from '../game/highlights.ts';
import { Avatar } from './Avatar.tsx';
import { Button } from './Button.tsx';
import { Meter } from './DrainBar.tsx';
import { Plate } from './Plate.tsx';
import { Txt } from './Txt.tsx';
import { C, INK } from './theme.ts';

/** A 9:16 results card, sized for TikTok and Instagram stories. */
function Card({ s, meId, width }: { s: RoomState; meId: string; width: number }) {
  const h = (width * 16) / 9;
  const u = width / 360; // scale unit
  const me = s.players.find((p) => p.id === meId)!;
  const other = s.mode === 'duos' ? s.players.find((p) => p.id !== meId) : undefined;
  const top = standings(s.players).slice(0, 3);
  const knower = other ? null : bestAtKnowing(s, meId);
  // The extra row needs space, so the logo and icons give some up.
  const logo = (knower ? 60 : 100) * u;
  const knows = other && [
    { label: t('{name} knows {other}', { name: me.name, other: other.name }), pct: knowsPct(s, me.id, other.id) ?? 0, color: C.lime },
    { label: t('{name} knows {other}', { name: other.name, other: me.name }), pct: knowsPct(s, other.id, me.id) ?? 0, color: C.sky },
  ];

  return (
    <View style={{ width, height: h, backgroundColor: C.bg, padding: 22 * u, justifyContent: 'space-between', overflow: 'hidden' }}>
      <Image source={require('../../assets/ui/bg-teal.png')} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} contentFit="cover" />
      <View style={{ alignItems: 'center', gap: 6 * u }}>
        <Image source={require('../../assets/ui/logo-still.webp')} style={{ width: logo, height: logo * 1.22 }} contentFit="contain" />
        <Txt f="m" size={26 * u} c={C.gold}>
          4cast
        </Txt>
        <Txt f="m" size={34 * u} center>
          {other ? t('How well do we know each other?') : t('Who knows the group best?')}
        </Txt>
      </View>

      {other && knows ? (
        <View style={{ gap: 12 * u }}>
          <View style={{ flexDirection: 'row', gap: 14 * u, justifyContent: 'center' }}>
            <Avatar avatar={me.avatar} size={84 * u} ring={C.text} />
            <Avatar avatar={other.avatar} size={84 * u} ring={C.text} />
          </View>
          {knows.map((k) => (
            <View key={k.label} style={{ gap: 4 * u }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <Txt size={25 * u} lines={1} style={{ flex: 1 }}>
                  {k.label}
                </Txt>
                <Txt f="l" size={46 * u} c={k.color}>
                  {k.pct}%
                </Txt>
              </View>
              <Meter value={k.pct / 100} color={k.color} height={20 * u} />
            </View>
          ))}
        </View>
      ) : (
        <View style={{ gap: 8 * u }}>
          {top.map((p, i) => (
            <Plate key={p.id} face={i === 0 ? C.cardHi : C.card} edge={i === 0 ? C.sky : C.edge} cut={['tl', 'br']} inner={{ flexDirection: 'row', alignItems: 'center', padding: 8 * u, gap: 10 * u }}>
              <Txt f="m" size={32 * u} c={p.rank === 1 ? C.gold : C.text} center style={{ width: 26 * u }}>
                {p.rank}
              </Txt>
              <Avatar avatar={p.avatar} size={(knower ? 46 : 54) * u} />
              <Txt size={27 * u} lines={1} style={{ flex: 1 }}>
                {p.name}
              </Txt>
              <Txt size={25 * u} c={C.gold}>
                {p.score.toLocaleString()}
              </Txt>
            </Plate>
          ))}
          {knower && (
            <View style={{ gap: 4 * u, marginTop: 4 * u }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <Txt size={23 * u} lines={1} style={{ flex: 1 }}>
                  {t('{name} knows {other}', { name: knower.player.name, other: me.name })}
                </Txt>
                <Txt f="l" size={38 * u} c={C.lime}>
                  {knower.pct}%
                </Txt>
              </View>
              <Meter value={knower.pct / 100} color={C.lime} height={16 * u} />
            </View>
          )}
          {me.rank > 3 && (
            <Txt size={22 * u} center>
              {t('{name} came #{n}', { name: me.name, n: me.rank })}
            </Txt>
          )}
        </View>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 * u }}>
        {!!storeUrl && (
          <View style={{ backgroundColor: C.text, padding: 6 * u, borderRadius: 3 }}>
            <QRCode value={storeUrl} size={64 * u} color={INK} backgroundColor={C.text} />
          </View>
        )}
        <View style={{ flexShrink: 1, alignItems: storeUrl ? 'flex-start' : 'center' }}>
          <Txt size={20 * u} c={C.dim}>
            {t('{p} players · {q} questions', { p: s.players.length, q: s.questions.filter((q) => !q.dropped).length })}
          </Txt>
          <Txt size={24 * u} center={!storeUrl}>
            {t('Think you know your friends? Play us.')}
          </Txt>
          {!!storeUrl && (
            <Txt size={20 * u} c={C.gold}>
              {t('Scan to get 4cast')}
            </Txt>
          )}
        </View>
      </View>
    </View>
  );
}

export function ShareButton({ s, meId, onOpen }: { s: RoomState; meId: string; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HostInstance>(null);
  const { width, height } = useWindowDimensions();
  const cardW = Math.min(width - 48, ((height - 200) * 9) / 16, 360);

  const share = async () => {
    setBusy(true);
    try {
      const uri = await captureRef(ref, { format: 'png', quality: 1, width: 1080, height: 1920 });
      if (Platform.OS !== 'web' && (await Sharing.isAvailableAsync())) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('Share your result') });
      } else {
        Alert.alert('Sharing works on the phone app');
      }
    } catch (e: any) {
      Alert.alert(t('Could not share'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button title={t('Share result')} kind="secondary" onPress={() => { setOpen(true); onOpen?.(); }} />
      <Modal visible={open} animationType="slide" transparent onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
          <View ref={ref} collapsable={false}>
            <Card s={s} meId={meId} width={cardW} />
          </View>
          <View style={{ width: cardW, gap: 10 }}>
            <Button title={t('Share')} onPress={share} busy={busy} />
            <Button title={t('Close')} kind="ghost" onPress={() => setOpen(false)} />
          </View>
        </View>
      </Modal>
    </>
  );
}
