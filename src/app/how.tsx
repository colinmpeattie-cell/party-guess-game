import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { goBack } from '../ui/grow.tsx';
import { loadProfile, markHowSeen, useGame } from '../backend/store.ts';
import { gameFrom, gameIn } from '../games/list.ts';
import { SCREENS, type HowCard } from '../games/screens.tsx';
import { optionArt } from '../game/content.ts';
import { GUESS_SECONDS, ROUND_MULTIPLIER } from '../game/rules.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Confetti } from '../ui/Confetti.tsx';
import { Tap, useFeelAt } from '../ui/Tap.tsx';
import { feel } from '../fx/feedback.ts';
import { Badge } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Meter } from '../ui/DrainBar.tsx';
import { Stage } from '../ui/OptionCard.tsx';
import { Steps } from '../ui/Steps.tsx';
import { Plate } from '../ui/Plate.tsx';
import { BarLink, Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { Enter, POP } from '../ui/motion.tsx';
import { AVATAR_COLORS, C } from '../ui/theme.ts';

const FOOD = ['fastfood/tacos', 'dogs/corgi', 'desserts/sundae', 'shoes/hightop'];
/** What Hanna picked in the question to try: the corgi. */
const PICKED = 1;
const maya = { emoji: 'M', face: 'cat', color: AVATAR_COLORS[0]! };
const dev = { emoji: 'D', face: 'fox', color: AVATAR_COLORS[6]! };
const ana = { emoji: 'A', face: 'panda', color: AVATAR_COLORS[4]! };

/** A few small cards explain a game: `game`, or the one `next` opens. `next` is where to go afterwards; without it, back to where you were. */
export default function How() {
  const { next, game } = useLocalSearchParams<{ next?: string; game?: string }>();
  const which = game ? gameFrom(game) : gameIn(next);
  const [i, setI] = useState(0);
  // Which picture the reader guessed on the second card.
  const [guess, setGuess] = useState<number | null>(null);
  const { width, height } = useWindowDimensions();
  const size = Math.min(width * 0.34, height * 0.17, 170);

  // Opened from a lobby: go back in when the host starts, so nobody misses their picks.
  const { state } = useGame();
  const started = !!state && state.status !== 'lobby' && state.status !== 'finished';
  useEffect(() => {
    if (started && router.canGoBack()) router.back();
  }, [started]);

  const done = async () => {
    await markHowSeen(which);
    if (!next) return router.canGoBack() ? goBack() : router.replace('/');
    if (await loadProfile()) router.replace(next as any);
    else router.replace({ pathname: '/profile', params: { next } });
  };

  const picks = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, width: size * 2 + 12 }}>
      {FOOD.map((k, n) => (
        <Enter key={k} delay={n * 70} scale={0.5} spring={POP}>
          <View style={{ width: size, height: size, overflow: 'hidden', borderWidth: n === 1 ? 5 : 0, borderColor: C.ink, opacity: n !== 1 ? 0.45 : 1 }}>
            <Stage art={optionArt(k)} />
          </View>
          {n === 1 && (
            <View style={{ position: 'absolute', right: -6, top: -6 }}>
              <Badge name="tick" size={36} />
            </View>
          )}
        </Enter>
      ))}
    </View>
  );

  // A question to try before inviting anyone.
  const tryIt = (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, width: size * 2 + 12 }}>
      {FOOD.map((k, n) => {
        const right = n === PICKED;
        const shown = guess !== null;
        return (
          <Tap
            key={k}
            disabled={shown}
            onPress={() => {
              setGuess(n);
              feel(right ? 'correct' : 'wrong');
            }}
            accessibilityRole="button"
            accessibilityLabel={optionArt(k)?.label}
          >
            <View style={{ width: size, height: size, overflow: 'hidden', borderWidth: shown && (right || n === guess) ? 5 : 0, borderColor: C.ink, opacity: shown && !right ? 0.45 : 1 }}>
              <Stage art={optionArt(k)} />
            </View>
            {shown && (right || n === guess) && (
              <View style={{ position: 'absolute', right: -6, top: -6 }}>
                <Badge name={right ? 'tick' : 'cross'} size={36} />
              </View>
            )}
          </Tap>
        );
      })}
    </View>
  );

  const original: HowCard[] = [
    { title: t('One player picks in secret'), body: t('Every question is about one player. They choose which of the 4 pictures is really them.'), art: picks },
    { title: guess === null ? t('Try it: what did Hanna pick?') : guess === PICKED ? t('Right! You know Hanna') : t('Nope, she picked the corgi'), body: t('Tap the picture you think they picked. You get {a} seconds in round 1, {b} in round 2 and {c} in round 3.', { a: GUESS_SECONDS[0]!, b: GUESS_SECONDS[1]!, c: GUESS_SECONDS[2]! }), art: tryIt },
    {
      title: t('Be right, and be fast'),
      body: t('The faster you get it right, the more it scores. Points are worth {a} times as much in round 2 and {b} times in round 3.', { a: ROUND_MULTIPLIER[1]!, b: ROUND_MULTIPLIER[2]! }),
      art: (
        <View style={{ alignSelf: 'stretch', gap: 8 }}>
          {([[maya, '+1,000'], [dev, '+640'], [ana, '0']] as const).map(([a, pts], n) => (
            <Enter key={a.face} delay={n * 110} x={-120}>
              <Plate inner={{ flexDirection: 'row', alignItems: 'center', padding: 8, gap: 12 }}>
                <Avatar avatar={a} size={54} />
                <Txt f="m" c={n < 2 ? C.ink : C.dim} style={{ flex: 1, textAlign: 'right', paddingRight: 8 }}>
                  {pts}
                </Txt>
              </Plate>
            </Enter>
          ))}
        </View>
      ),
    },
    {
      title: t('Find out who knows you best'),
      body: t('After 3 rounds, the most points wins. You also see how well your friends really know you.'),
      art: (
        <Plate style={{ alignSelf: 'stretch' }} inner={{ padding: 16, gap: 12 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <Avatar avatar={maya} size={84} />
            <Avatar avatar={dev} size={84} />
          </View>
          <Txt f="l" c={C.ink} center>
            92%
          </Txt>
          <Meter value={0.92} color={C.ink} height={18} />
        </Plate>
      ),
    },
  ];
  const own = SCREENS[which]?.how;
  const cards = own ? own() : original;
  const card = cards[i]!;
  const last = i === cards.length - 1;
  // Each card makes the sound its moment makes in the game. The last one ends on a small win.
  useFeelAt('lock', 350, i === 0);
  useFeelAt('answered', 350, i === 1 && !last);
  useFeelAt('points', 200, i === 2 && !last);
  useFeelAt('correct', 150, last);

  return (
    <Screen
      scroll
      left={i > 0 ? <BarLink title={t('Back')} onPress={() => setI(i - 1)} /> : <BarLink title={next ? t('Skip') : t('Close')} onPress={done} />}
      right={<Steps at={i + 1} of={cards.length} />}
      style={{ gap: 24, justifyContent: 'center' }}
      footer={<Button title={last ? (next ? t('Let’s play') : t('Got it')) : t('Next')} onPress={last ? done : () => setI(i + 1)} />}
    >
      <View key={i} style={{ alignItems: 'center' }} accessibilityElementsHidden={!!own || i !== 1} importantForAccessibility={!own && i === 1 ? 'auto' : 'no-hide-descendants'}>
        {last && <Confetti rx={width * 0.45} ry={170} />}
        {card.art}
      </View>
      <View style={{ gap: 12 }} accessibilityLiveRegion="polite">
        <Txt f="m" size={26} center>
          {card.title}
        </Txt>
        <Txt size={17} center>
          {card.body}
        </Txt>
      </View>
    </Screen>
  );
}
