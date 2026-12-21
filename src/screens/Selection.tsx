import { t } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { getQuestion } from '../game/content.ts';
import { waitingOn } from '../game/highlights.ts';
import { GUESS_SECONDS, ROUND_MULTIPLIER } from '../game/rules.ts';
import { myPicks, useNow } from '../backend/store.ts';
import { feel } from '../fx/feedback.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { OptionGrid } from '../ui/OptionGrid.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C, F } from '../ui/theme.ts';

const INTRO_MS = 2500;

/** Pre-round selection: each player privately locks the answers to the questions they drive this round. */
export function Selection({ game, s }: { game: GameBackend; s: RoomState }) {
  const now = useNow(250);
  const [page, setPage] = useState(0);
  const [busy, setBusy] = useState(false);

  const mine = s.questions.filter((q) => q.round === s.round && q.driverId === game.playerId);
  const todo = mine.filter((q) => !q.locked);
  const current = todo[0];
  const secs = Math.max(0, Math.ceil((s.phaseEndsAt - now) / 1000));
  const waiting = waitingOn(s);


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
    } catch (e: any) {
      Alert.alert(t('Could not lock that in'), t(e.message ?? String(e)));
    } finally {
      setBusy(false);
    }
  };

  const header = (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
      <View>
        <Text style={{ color: C.accent2, fontFamily: F.display }}>
          {t('ROUND {n} OF 3 · {x}x POINTS · {s}s GUESSES', { n: s.round, x: ROUND_MULTIPLIER[s.round - 1]!, s: GUESS_SECONDS[s.round - 1]! })}
        </Text>
        <Text style={{ color: C.text, fontSize: 24, fontFamily: F.display }}>{t('Pick your answers')}</Text>
      </View>
      <Text style={{ color: secs <= 10 ? C.red : C.text, fontSize: 28, fontFamily: F.display }}>{secs}s</Text>
    </View>
  );

  if (intro) {
    const blurb = [t('Easy ones to warm up'), t('Getting narrower'), t('Really know them? Fast and specific')][s.round - 1];
    return (
      <Screen style={{ alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <Text style={{ color: C.accent2, fontFamily: F.display, fontSize: 18, letterSpacing: 2 }}>{t('ROUND {n} OF 3', { n: s.round })}</Text>
        <Text style={{ color: C.text, fontSize: 96, fontFamily: F.display }}>{ROUND_MULTIPLIER[s.round - 1]}x</Text>
        <Text style={{ color: C.text, fontSize: 22, fontFamily: F.heavy }}>{t('points · {s} second guesses', { s: GUESS_SECONDS[s.round - 1]! })}</Text>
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
          <Text style={{ color: C.text, fontSize: 26, fontFamily: F.display }}>{t('You’re locked in')}</Text>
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
    <Screen style={{ padding: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={{ color: C.accent2, fontSize: 20, fontFamily: F.display }}>{t('Pick your answer')}</Text>
        <Text style={{ color: secs <= 10 ? C.red : C.text, fontSize: 28, fontFamily: F.display }}>{secs}s</Text>
      </View>
      <Text style={{ color: C.text, fontSize: 22, fontFamily: F.display, marginVertical: 6 }}>{meta.pick}</Text>
      <OptionGrid options={meta.options} selected={page} onPick={setPage} />
      <View style={{ height: 8 }} />
      <Button title={t("That's me: {label}", { label: meta.options[page].label })} onPress={lock} busy={busy} />
    </Screen>
  );
}
