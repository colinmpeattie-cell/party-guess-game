import { t } from '../i18n/index.ts';
import { useRef, useState } from 'react';
import { Alert, Modal, Platform, Text, View, useWindowDimensions, type HostInstance } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import type { RoomState } from '../game/types.ts';
import { knowsPct, standings } from '../game/highlights.ts';
import { Avatar } from './Avatar.tsx';
import { Button } from './Button.tsx';
import { C, F } from './theme.ts';

/** A 9:16 results card, sized for TikTok and Instagram stories. */
function Card({ s, meId, width }: { s: RoomState; meId: string; width: number }) {
  const h = (width * 16) / 9;
  const u = width / 360; // scale unit
  const me = s.players.find((p) => p.id === meId)!;
  const other = s.mode === 'duos' ? s.players.find((p) => p.id !== meId) : undefined;
  const top = standings(s.players).slice(0, 3);
  const medals = [C.gold, '#C0C7D1', '#CD7F32'];

  return (
    <View
      style={{
        width,
        height: h,
        backgroundColor: C.bg,
        borderRadius: 24 * u,
        padding: 26 * u,
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <View style={{ position: 'absolute', top: -80 * u, right: -80 * u, width: 260 * u, height: 260 * u, borderRadius: 130 * u, backgroundColor: C.accent, opacity: 0.35 }} />
      <View style={{ position: 'absolute', bottom: -100 * u, left: -60 * u, width: 280 * u, height: 280 * u, borderRadius: 140 * u, backgroundColor: C.accent2, opacity: 0.25 }} />

      <View>
        <Text style={{ color: C.accent2, fontFamily: F.display, fontSize: 14 * u, letterSpacing: 2 * u }}>4CAST</Text>
        <Text style={{ color: C.text, fontFamily: F.display, fontSize: 30 * u, marginTop: 4 * u }}>
          {other ? t('How well do we know each other?') : t('Who knows the group best?')}
        </Text>
      </View>

      {other ? (
        <View style={{ alignItems: 'center', gap: 18 * u }}>
          <View style={{ flexDirection: 'row', gap: 18 * u }}>
            <Avatar avatar={me.avatar} size={96 * u} />
            <Avatar avatar={other.avatar} size={96 * u} />
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: C.text, fontSize: 72 * u, fontFamily: F.display }}>{knowsPct(s, me.id, other.id) ?? 0}%</Text>
            <Text style={{ color: C.text, fontSize: 18 * u, fontFamily: F.heavy }}>
              {me.name} knows {other.name}
            </Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: C.accent, fontSize: 56 * u, fontFamily: F.display }}>{knowsPct(s, other.id, me.id) ?? 0}%</Text>
            <Text style={{ color: C.text, fontSize: 18 * u, fontFamily: F.heavy }}>
              {other.name} knows {me.name}
            </Text>
          </View>
        </View>
      ) : (
        <View style={{ gap: 14 * u }}>
          {top.map((p, i) => (
            <View
              key={p.id}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: i === 0 ? C.cardHi : C.card,
                borderRadius: 18 * u,
                padding: 12 * u,
                gap: 12 * u,
              }}
            >
              <View style={{ width: 34 * u, height: 34 * u, borderRadius: 17 * u, backgroundColor: medals[p.rank - 1] ?? C.card, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: C.bg, fontFamily: F.display, fontSize: 18 * u }}>{p.rank}</Text>
              </View>
              <Avatar avatar={p.avatar} size={52 * u} />
              <Text style={{ color: C.text, fontFamily: F.display, fontSize: 20 * u, flex: 1 }} numberOfLines={1}>
                {p.name}
              </Text>
              <Text style={{ color: C.text, fontFamily: F.display, fontSize: 18 * u }}>{p.score.toLocaleString()}</Text>
            </View>
          ))}
          {me.rank > 3 && (
            <Text style={{ color: C.dim, fontSize: 15 * u, textAlign: 'center', fontFamily: F.bold }}>
              {t('{name} came #{n}', { name: me.name, n: me.rank })}
            </Text>
          )}
        </View>
      )}

      <View>
        <Text style={{ color: C.dim, fontSize: 14 * u, fontFamily: F.bold }}>{t('{p} players · {q} questions', { p: s.players.length, q: s.questions.filter((q) => !q.dropped).length })}</Text>
        <Text style={{ color: C.text, fontSize: 16 * u, fontFamily: F.display, marginTop: 2 * u }}>{t('Think you know your friends? Play us.')}</Text>
      </View>
    </View>
  );
}

export function ShareButton({ s, meId }: { s: RoomState; meId: string }) {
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
      <Button title={t('Share result')} kind="secondary" onPress={() => setOpen(true)} />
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
