import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState } from 'react';
import { Alert, ScrollView, Text, View, useWindowDimensions, type ScrollViewInstance } from 'react-native';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { getQuestion } from '../game/content.ts';
import { waitingOn } from '../game/highlights.ts';
import { GUESS_SECONDS, ROUND_MULTIPLIER } from '../game/rules.ts';
import { myPicks, useNow } from '../backend/store.ts';
import { feel } from '../fx/feedback.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { OptionCard } from '../ui/OptionCard.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C } from '../ui/theme.ts';

const INTRO_MS = 2500;

/** Pre-round selection: each player privately locks the answers to the questions they drive this round. */
export function Selection({ game, s }: { game: GameBackend; s: RoomState }) {
  const now = useNow(250);
  const { width } = useWindowDimensions();
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);
  const scroller = useRef<ScrollViewInstance>(null);

  const mine = s.questions.filter((q) => q.round === s.round && q.driverId === game.playerId);
  const todo = mine.filter((q) => !q.locked);
  const current = todo[0];
  const secs = Math.max(0, Math.ceil((s.phaseEndsAt - now) / 1000));
  const waiting = waitingOn(s);

  const cardW = Math.min(width - 80, 420);

  // A short intro card at the start of each round.
  const intro = now - s.phaseStartedAt < INTRO_MS;
  useEffect(() => {
    feel('reveal');
  }, []);

  const lock = async () => {
    if (!current) return;
    setBusy(true);
    try {
      await game.lockPick(current.round, current.idx, page);
      myPicks.set(`${current.round}:${current.idx}`, page);
      setPage(0);
      scroller.current?.scrollTo({ x: 0, animated: false });
    } catch (e: any) {
      Alert.alert(t('Could not lock that in'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };

  const header = (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <View>
        <Text style={{ color: C.accent2, fontWeight: '900' }}>
          {t('ROUND {n} OF 3 · {x}x POINTS · {s}s GUESSES', { n: s.round, x: ROUND_MULTIPLIER[s.round - 1]!, s: GUESS_SECONDS[s.round - 1]! })}
        </Text>
        <Text style={{ color: C.text, fontSize: 24, fontWeight: '900' }}>{t('Pick your answers')}</Text>
      </View>
      <Text style={{ color: secs <= 10 ? C.red : C.text, fontSize: 28, fontWeight: '900' }}>{secs}s</Text>
    </View>
  );

  if (intro) {
    const blurb = [t('Easy ones to warm up'), t('Getting narrower'), t('Really know them? Fast and specific')][s.round - 1];
    return (
      <Screen style={{ alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <Text style={{ color: C.accent2, fontWeight: '900', fontSize: 18, letterSpacing: 2 }}>{t('ROUND {n} OF 3', { n: s.round })}</Text>
        <Text style={{ color: C.text, fontSize: 96, fontWeight: '900' }}>{ROUND_MULTIPLIER[s.round - 1]}x</Text>
        <Text style={{ color: C.text, fontSize: 22, fontWeight: '800' }}>{t('points · {s} second guesses', { s: GUESS_SECONDS[s.round - 1]! })}</Text>
        <Text style={{ color: C.dim, fontSize: 16, marginTop: 8 }}>{blurb}</Text>
      </Screen>
    );
  }

  if (!current) {
    return (
      <Screen>
        {header}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 }}>
          <Ionicons name="lock-closed" size={64} color={C.text} />
          <Text style={{ color: C.text, fontSize: 26, fontWeight: '900' }}>{t('You’re locked in')}</Text>
          {waiting.length > 0 && (
            <>
              <Text style={{ color: C.dim, fontSize: 16 }}>{t('Waiting on {names}', { names: waiting.map((p) => p.name).join(', ') })}</Text>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                {waiting.map((p) => (
                  <Avatar key={p.id} avatar={p.avatar} size={40} />
                ))}
              </View>
            </>
          )}
          <Text style={{ color: C.dim, fontSize: 13, textAlign: 'center', marginTop: 10 }}>
            {t('The round starts when everyone is done.')}{'\n'}{t('Anything not picked in time gets skipped.')}
          </Text>
        </View>
      </Screen>
    );
  }

  const meta = getQuestion(current.questionId);
  return (
    <Screen>
      {header}
      <Text style={{ color: C.dim, fontWeight: '700' }}>
        {t('Question {n} of {total} · only you can see this', { n: mine.length - todo.length + 1, total: mine.length })}
      </Text>
      <Text style={{ color: C.text, fontSize: 28, fontWeight: '900', marginVertical: 10 }}>{meta.pick}</Text>

      <ScrollView
        ref={scroller}
        horizontal
        snapToInterval={cardW + 16}
        decelerationRate="fast"
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, marginHorizontal: -20 }}
        contentContainerStyle={{ paddingHorizontal: (width - cardW) / 2 - 8 }}
        onScroll={(e) => {
          const p = Math.round(e.nativeEvent.contentOffset.x / (cardW + 16));
          if (p !== page && p >= 0 && p < 4) setPage(p);
        }}
        scrollEventThrottle={32}
      >
        {meta.options.map((o, i) => (
          <View key={i} style={{ marginHorizontal: 8 }}>
            <OptionCard art={o} number={i + 1} size={cardW} highlight={i === page ? C.accent2 : undefined} />
          </View>
        ))}
      </ScrollView>

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8, marginVertical: 14 }}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: i === page ? C.accent2 : C.cardHi }} />
        ))}
      </View>
      <View style={{ flex: 1 }} />
      <Button title={t("That's me: #{n} {label}", { n: page + 1, label: meta.options[page].label })} onPress={lock} busy={busy} />
      <Text style={{ color: C.dim, fontSize: 12, textAlign: 'center', marginTop: 8 }}>{t('Swipe to see all 4. Locked picks can’t be changed.')}</Text>
    </Screen>
  );
}
