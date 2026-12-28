import { t } from '../i18n/index.ts';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, Modal, Platform, View, useWindowDimensions, type HostInstance, type ViewStyle } from 'react-native';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import QRCode from 'react-native-qrcode-svg';
import { storeUrl } from '../config.ts';
import { asksQuestions, gameInfo } from '../games/list.ts';
import { SCREENS } from '../games/screens.tsx';
import type { RoomState } from '../game/types.ts';
import { bestAtKnowing, knowsPct, partner, standings } from '../game/highlights.ts';
import { Avatar } from './Avatar.tsx';
import { Button } from './Button.tsx';
import { Meter } from './DrainBar.tsx';
import { Logo } from './Logo.tsx';
import { Plate } from './Plate.tsx';
import { Dim } from './Sheet.tsx';
import { Tap } from './Tap.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** A 9:16 results card, sized for TikTok and Instagram stories. */
function Card({ s, meId, width }: { s: RoomState; meId: string; width: number }) {
  const h = (width * 16) / 9;
  const u = width / 360; // scale unit
  const me = s.players.find((p) => p.id === meId)!;
  const other = partner(s, meId);
  const top = standings(s.players).slice(0, 3);
  const knower = other ? null : bestAtKnowing(s, meId);
  // The extra row needs space, so the logo and icons give some up.
  const own = SCREENS[s.game];
  const logo = (knower || own?.Share ? 96 : 128) * u;
  const knows = other && [
    { label: t('{name} knows {other}', { name: me.name, other: other.name }), pct: knowsPct(s, me.id, other.id) ?? 0, color: C.ink },
    { label: t('{name} knows {other}', { name: other.name, other: me.name }), pct: knowsPct(s, other.id, me.id) ?? 0, color: C.ink },
  ];

  return (
    <View style={{ width, height: h, backgroundColor: C.bg, padding: 22 * u, justifyContent: 'space-between', overflow: 'hidden' }}>
      <View style={{ alignItems: 'center', gap: 6 * u }}>
        <Logo size={logo} />
        <Txt f="m" size={19 * u} c={C.ink}>
          4cast
        </Txt>
        <Txt f="m" size={27 * u} center>
          {own?.shareTitle ? own.shareTitle(s) : !asksQuestions(s.game) ? gameInfo(s.game).name : other ? t('How well do we know each other?') : t('Who knows the group best?')}
        </Txt>
      </View>

      {own?.Share ? (
        <own.Share s={s} u={u} />
      ) : other && knows ? (
        <View style={{ gap: 12 * u }}>
          <View style={{ flexDirection: 'row', gap: 14 * u, justifyContent: 'center' }}>
            <Avatar avatar={me.avatar} size={84 * u} />
            <Avatar avatar={other.avatar} size={84 * u} />
          </View>
          {knows.map((k) => (
            <View key={k.label} style={{ gap: 4 * u }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <Txt size={18 * u} lines={1} style={{ flex: 1 }}>
                  {k.label}
                </Txt>
                <Txt f="l" size={36 * u} c={k.color}>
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
            <Plate key={p.id} inner={{ flexDirection: 'row', alignItems: 'center', padding: 8 * u, gap: 10 * u }}>
              <Txt f="m" size={22 * u} c={C.ink} center style={{ width: 26 * u }}>
                {p.rank}
              </Txt>
              <Avatar avatar={p.avatar} size={(knower ? 46 : 54) * u} />
              <Txt size={19 * u} lines={1} style={{ flex: 1 }}>
                {p.name}
              </Txt>
              <Txt size={18 * u} c={C.ink}>
                {p.score.toLocaleString()}
              </Txt>
            </Plate>
          ))}
          {knower && (
            <View style={{ gap: 4 * u, marginTop: 4 * u }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <Txt size={17 * u} lines={1} style={{ flex: 1 }}>
                  {t('{name} knows {other}', { name: knower.player.name, other: me.name })}
                </Txt>
                <Txt f="l" size={30 * u} c={C.ink}>
                  {knower.pct}%
                </Txt>
              </View>
              <Meter value={knower.pct / 100} color={C.ink} height={16 * u} />
            </View>
          )}
          {me.rank > 3 && (
            <Txt size={16 * u} center>
              {t('{name} came #{n}', { name: me.name, n: me.rank })}
            </Txt>
          )}
        </View>
      )}

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 14 * u }}>
        {!!storeUrl && (
          <View style={{ backgroundColor: C.surface, padding: 8 * u }}>
            <QRCode value={storeUrl} size={64 * u} color={C.ink} backgroundColor={C.surface} />
          </View>
        )}
        <View style={{ flexShrink: 1, alignItems: storeUrl ? 'flex-start' : 'center' }}>
          <Txt size={14 * u} c={C.dim}>
            {asksQuestions(s.game) ? t('{p} players · {q} questions', { p: s.players.length, q: s.questions.filter((q) => !q.dropped).length }) : `${gameInfo(s.game).name} · ${t('{n} players', { n: s.players.length })}`}
          </Txt>
          <Txt size={16 * u} center={!storeUrl}>
            {t('Think you know your friends? Play us.')}
          </Txt>
          {!!storeUrl && (
            <Txt size={14 * u} c={C.ink}>
              {t('Scan to get 4cast')}
            </Txt>
          )}
        </View>
      </View>
    </View>
  );
}

/** Feeds the card out of a slot, a line at a time, like a photo booth. */
function Printer({ width, children }: { width: number; children: ReactNode }) {
  const h = (width * 16) / 9;
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withDelay(180, withTiming(1, { duration: 900, easing: Easing.linear })));
  }, [p]);
  const feed = useAnimatedStyle(() => ({ transform: [{ translateY: -h * (1 - Math.round(p.get() * LINES) / LINES) }] }));
  return (
    <View>
      <View style={{ height: 10, marginHorizontal: -10, backgroundColor: C.surface }} />
      <View style={{ width, height: h, overflow: 'hidden' }}>
        <Animated.View style={feed}>{children}</Animated.View>
      </View>
    </View>
  );
}
const LINES = 18;

export function ShareButton({ s, meId, ...rest }: { s: RoomState; meId: string; onOpen?: () => void; small?: boolean; style?: ViewStyle }) {
  return <SharePicture card={(width) => <Card s={s} meId={meId} width={width} />} {...rest} />;
}

/** A button that shows a 9:16 card and shares it as a picture. */
export function SharePicture({ card, onOpen, small, style }: { card: (width: number) => ReactNode; onOpen?: () => void; small?: boolean; style?: ViewStyle }) {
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
        Alert.alert(t('Sharing works on the phone app'));
      }
    } catch (e: any) {
      Alert.alert(t('Could not share'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button title={t('Share result')} kind="secondary" small={small} style={style} onPress={() => { setOpen(true); onOpen?.(); }} />
      <Modal visible={open} animationType="fade" transparent onRequestClose={() => setOpen(false)}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 16 }}>
          <Dim close={() => setOpen(false)} by={0.97} />
          <Printer width={cardW}>
            <View ref={ref} collapsable={false}>
              {card(cardW)}
            </View>
          </Printer>
          <View style={{ width: cardW, gap: 10 }}>
            <Button title={t('Share')} kind="secondary" small={false} onPress={share} busy={busy} />
            <Tap onPress={() => setOpen(false)} accessibilityRole="button" style={{ minHeight: 46, justifyContent: 'center' }}>
              <Txt f="m" size={18} c={C.surface} center>
                {t('Close')}
              </Txt>
            </Tap>
          </View>
        </View>
      </Modal>
    </>
  );
}
