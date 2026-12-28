import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Alert, Linking, Platform, View, useWindowDimensions } from 'react-native';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import type { GameBackend } from '../../backend/types.ts';
import { useNow } from '../../backend/store.ts';
import { loadSounds } from '../../fx/feedback.ts';
import type { Player, RoomState } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Avatar } from '../../ui/Avatar.tsx';
import { Badge } from '../../ui/Badge.tsx';
import { Button } from '../../ui/Button.tsx';
import { Confetti } from '../../ui/Confetti.tsx';
import { DrainBar } from '../../ui/DrainBar.tsx';
import { Num } from '../../ui/Num.tsx';
import { Screen } from '../../ui/Screen.tsx';
import { Segmented } from '../../ui/Segmented.tsx';
import { Tap, useCountdown, useFeelAt } from '../../ui/Tap.tsx';
import { Txt, widthOf } from '../../ui/Txt.tsx';
import { Bump, Enter, Hop, POP } from '../../ui/motion.tsx';
import { C, GUTTER, MAX_W } from '../../ui/theme.ts';
import { TARGETS, dataOf, pretended, wordOf, type Data } from './rules.ts';
import { rememberGuesser } from './setup.ts';
import { RECORD_MS, useTurn, type TurnSound } from './useTurn.ts';

/** How often the speaker may hear the reversed word again, and the guesser the clip. */
const REPLAYS = 3;
const AWAKE = 'backwards';

export function SayItBackwards({ game, s }: { game: GameBackend; s: RoomState }) {
  const d = dataOf(s);
  const me = s.players.find((p) => p.id === game.playerId)!;
  useEffect(() => {
    loadSounds(['turn', 'record', 'recorded']);
    // Someone with their hands over their ears doesn't touch the phone, and a locked one drops out of the game.
    activateKeepAwakeAsync(AWAKE).catch(() => {});
    return () => void deactivateKeepAwake(AWAKE).catch(() => {});
  }, []);
  useEffect(() => rememberGuesser(d.guesser), [d.guesser]);
  // Two at the target keep going until one is ahead.
  const tied = !d.team && s.players.filter((p) => p.score >= d.target!).length > 1;
  const bar = {
    left: d.team ? <Clock until={d.until!} /> : s.phase === 'choose' ? undefined : <Txt f="m" size={18}>{tied ? t('Tiebreaker') : t('First to {n}', { n: d.target! })}</Txt>,
    right: s.phase === 'choose' ? undefined : <Score n={me.score} show={d.team || d.guesser !== me.id} />,
  };
  if (s.phase === 'choose') return <Choose game={game} s={s} d={d} />;
  return <Turn key={d.at} game={game} s={s} d={d} me={me} bar={bar} />;
}

function Score({ n, show }: { n: number; show: boolean }) {
  if (!show) return null;
  return (
    <Bump on={n} by={1.3}>
      <Txt f="m" size={18} lines={1}>
        {t(n === 1 ? '{n} word' : '{n} words', { n })}
      </Txt>
    </Bump>
  );
}

/** What is left of a team's three minutes. */
function Clock({ until }: { until: number }) {
  const left = Math.max(0, Math.ceil((until - useNow(250)) / 1000));
  return left ? (
    <Num size={18}>{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`}</Num>
  ) : (
    <Txt f="m" size={18}>
      {t('Last word')}
    </Txt>
  );
}

/** Before the first turn, the host says who guesses for the whole game. */
function Choose({ game, s, d }: { game: GameBackend; s: RoomState; d: Data }) {
  const isHost = s.hostId === game.playerId;
  const [guesser, setGuesser] = useState(d.guesser);
  const [target, setTarget] = useState<number>(d.target!);
  const host = s.players.find((p) => p.id === s.hostId);
  const send = useSend(game, s);
  if (!isHost)
    return (
      <Stage title={t('Who will guess?')} sub={t('{name} is picking', { name: host?.name ?? '' })} faces={host ? [host] : []}>
        <DrainBar s={s} label={t('One person guesses. Everyone else speaks')} />
      </Stage>
    );
  return (
    <Screen
      style={{ gap: 16 }}
      footer={
        <>
          <Button title={t('Start')} disabled={s.done.includes(game.playerId)} onPress={() => send({ guesser, target })} />
          <DrainBar s={s} label={t('Starts by itself')} />
        </>
      }
    >
      <Headline>{t('Who will guess?')}</Headline>
      <Txt>{t('They guess the whole game and don’t score. Everyone else says words backwards.')}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }}>
        {s.players.map((p, i) => {
          const on = p.id === guesser;
          return (
            <Enter key={p.id} delay={i * 50} scale={0.2} spring={POP} style={{ width: '25%' }}>
              <Tap onPress={() => setGuesser(p.id)} accessibilityRole="button" accessibilityLabel={p.name} accessibilityState={{ selected: on }} style={{ alignItems: 'center', gap: 4, paddingVertical: 8, backgroundColor: on ? C.pop : undefined }}>
                <Avatar avatar={p.avatar} size={64} ring={on ? C.ink : undefined} />
                <Txt f="m" size={16} lines={1} center style={{ maxWidth: '94%' }}>
                  {p.name}
                </Txt>
              </Tap>
            </Enter>
          );
        })}
      </View>
      <Segmented value={target} onChange={setTarget} options={TARGETS.map((n) => ({ value: n as number, label: t('First to {n}', { n }) }))} />
    </Screen>
  );
}

/** Sends the one move of a step. A second tap, or one that comes too late, does nothing. */
function useSend(game: GameBackend, s: RoomState) {
  const sent = useRef('');
  return async (move: unknown) => {
    const step = s.step!;
    if (sent.current === step) return;
    sent.current = step;
    try {
      await game.move(step, move);
    } catch (e) {
      const { message } = e as Error;
      if (/Already locked|Too late|Time is up/.test(message)) return;
      sent.current = '';
      Alert.alert(t('Could not send that'), t(message));
    }
  };
}

type Bar = { left?: ReactNode; right?: ReactNode };

/** One turn, from covering the ears to the result. It stays mounted, because the speaker's phone keeps the recording until the end. */
function Turn({ game, s, d, me, bar }: { game: GameBackend; s: RoomState; d: Data; me: Player; bar: Bar }) {
  const by = (id: string | null) => s.players.find((p) => p.id === id);
  const speaker = by(d.speaker)!;
  const guesser = by(d.guesser)!;
  const role = me.id === speaker.id ? 'speaker' : me.id === guesser.id ? 'guesser' : 'other';
  // In a pretend room nobody else has a voice, so this phone plays their turns too.
  const pretend = game.kind === 'test';
  const word = role === 'speaker' ? wordOf(s) : null;
  const sound = useTurn({ mine: role === 'speaker', pretend, word });
  const send = useSend(game, s);
  useFeelAt('turn', 0);
  const { halt, pretendTo } = sound;
  useEffect(() => {
    if (s.phase !== 'speak') halt();
    if (s.phase === 'guess' && pretend && role !== 'speaker') pretendTo(pretended.word);
  }, [s.phase, pretend, role, halt, pretendTo]);
  const names = { speaker: speaker.name, guesser: guesser.name };

  if (s.phase === 'judge') return <Judge bar={bar} s={s} d={d} role={role} guesser={guesser} send={send} />;
  if (s.phase === 'answer') return <Answer bar={bar} s={s} d={d} speaker={speaker} guesser={guesser} sound={sound} />;

  if (role === 'speaker') {
    if (s.phase === 'ready') return <Ready bar={bar} s={s} guesser={guesser} speaker={speaker} sound={sound} send={send} />;
    if (s.phase === 'speak') return <Speak bar={bar} s={s} word={word ?? ''} guesser={guesser} sound={sound} send={send} />;
    return (
      <Stage bar={bar} faces={[guesser]} title={t('What did {guesser} hear?', names)} sub={t('Don’t help!')}>
        {sound.recorded && <Button kind="secondary" title={sound.replayed ? t('That was the last time') : t('Play it once more')} sound={null} disabled={sound.replayed || sound.playing} onPress={sound.replay} />}
        <DrainBar s={s} label={t('{guesser} is guessing', names)} />
      </Stage>
    );
  }

  if (role === 'guesser') {
    if (s.phase === 'guess') return <Guess bar={bar} s={s} speaker={speaker} send={send} pretend={pretend} sound={sound} />;
    return (
      <Stage bar={bar} faces={[me]} hop title={t('Cover your ears!')} sub={t(s.phase === 'ready' ? '{speaker} is about to hear the word. Don’t look at their phone.' : 'Keep them covered until {speaker} waves at you.', names)}>
        <DrainBar s={s} label={t('{speaker} is up', names)} />
      </Stage>
    );
  }

  const [title, sub] =
    s.phase === 'ready'
      ? [t('{speaker} is up', names), t('{guesser} covers their ears. Make sure of it.', names)]
      : s.phase === 'speak'
        ? [t('Shh! Listen'), t('{speaker} hears a word, then says it backwards.', names)]
        : [t('Does {guesser} get it?', names), t('Don’t help!')];
  return (
    <Stage bar={bar} faces={[speaker, guesser]} title={title!} sub={sub}>
      <DrainBar s={s} label={s.phase === 'guess' ? t('{guesser} is guessing', names) : t('{speaker} is up', names)} />
    </Stage>
  );
}

const useWide = () => Math.min(useWindowDimensions().width, MAX_W) - 2 * GUTTER;

/** Words as large as fit, on as few lines as look good. */
function Headline({ children, center }: { children: string; center?: boolean }) {
  const wide = useWide();
  const small = useWindowDimensions().height < 700;
  const longest = Math.max(...children.split(' ').map(widthOf));
  // Block letters are drawn 1.2 times as large as the size asked for.
  const most = children.length > 24 ? 46 : small ? 50 : 64;
  const size = Math.min(most, wide / (longest * 1.25));
  return (
    <Txt f="l" size={size} center={center} lines={4}>
      {children}
    </Txt>
  );
}

/** Icons, a few huge words, and what to do at the bottom. */
function Stage({ bar, faces, hop, title, sub, children }: { bar?: Bar; faces: Player[]; hop?: boolean; title: string; sub?: string; children?: ReactNode }) {
  const small = useWindowDimensions().height < 700;
  const size = (faces.length > 1 ? 112 : 148) * (small ? 0.65 : 1);
  return (
    <Screen {...bar} footer={children} style={{ justifyContent: 'center', alignItems: 'center', gap: small ? 12 : 20 }}>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        {faces.map((p, i) => (
          <Enter key={p.id} delay={i * 90} scale={0.2} spring={POP}>
            {hop ? <Hop><Avatar avatar={p.avatar} size={size} /></Hop> : <Avatar avatar={p.avatar} size={size} />}
          </Enter>
        ))}
      </View>
      <Enter key={title} y={30} style={{ alignItems: 'center', gap: 12 }}>
        <Headline center>{title}</Headline>
        {!!sub && (
          <Txt size={19} center>
            {sub}
          </Txt>
        )}
      </Enter>
    </Screen>
  );
}

type Send = (move: unknown) => Promise<void>;

/** The speaker checks the guesser's ears, and the phone asks for the microphone if it hasn't yet. */
function Ready({ bar, s, speaker, guesser, sound, send }: { bar: Bar; s: RoomState; speaker: Player; guesser: Player; sound: TurnSound; send: Send }) {
  const [refused, setRefused] = useState(false);
  const go = async () => {
    if (await sound.allow()) return send(true);
    setRefused(true);
  };
  if (refused)
    return (
      <Stage bar={bar} faces={[speaker]} title={t('No microphone')} sub={t('Say It Backwards has to record you. You can turn the microphone on for 4cast in your phone’s settings.')}>
        {Platform.OS !== 'web' && <Button title={t('Open settings')} onPress={() => Linking.openSettings()} />}
        <Button kind="secondary" title={t('Skip my turn')} onPress={() => send(false)} />
        <DrainBar s={s} label={t('{speaker} is up', { speaker: speaker.name })} />
      </Stage>
    );
  return (
    <Stage bar={bar} faces={[speaker]} title={t('Your turn!')} sub={t('{guesser} has to cover their ears before you hear the word.', { guesser: guesser.name })}>
      <Txt size={15} c={C.dim} center>
        {t('Your voice is recorded for up to {n} seconds. It stays on this phone and is deleted after your turn.', { n: RECORD_MS / 1000 })}
      </Txt>
      <Button title={t('Their ears are covered')} onPress={go} />
      <DrainBar s={s} label={t('Your turn is skipped at zero')} />
    </Stage>
  );
}

/** Hear it, hear it backwards, say it backwards, then get the guesser to listen. */
function Speak({ bar, s, word, guesser, sound, send }: { bar: Bar; s: RoomState; word: string; guesser: Player; sound: TurnSound; send: Send }) {
  const { stage, heard } = sound;
  const { listen } = sound;
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    listen();
  }, [listen]);
  const left = REPLAYS - sound.again;
  const back = stage !== 'word';

  const title = { word: t('The word is'), back: t('Backwards it’s'), try: t('Now you say it'), recording: t('Say it backwards!'), working: t('One moment'), done: t('Got it!') }[stage];
  return (
    <Screen
      {...bar}
      style={{ justifyContent: 'center', gap: 20 }}
      footer={
        <>
          {stage === 'recording' ? (
            <>
              <Button title={t('Done')} sound={null} onPress={sound.stop} />
              {sound.span && <DrainBar s={sound.span} label={t('Recording')} />}
            </>
          ) : stage === 'done' ? (
            <>
              <Button
                title={t('Play it for {guesser}', { guesser: guesser.name })}
                sound={null}
                onPress={() => {
                  sound.play();
                  return send(true);
                }}
              />
              <DrainBar s={s} label={t('Your turn is skipped at zero')} />
            </>
          ) : (
            <>
              <Button title={t('Record')} sound={null} disabled={stage !== 'try' || sound.playing} busy={stage === 'working'} onPress={sound.record} />
              <Button kind="secondary" title={left > 0 ? t('Hear it backwards again ({n})', { n: left }) : t('No more listening')} sound={null} disabled={stage !== 'try' || sound.playing || left <= 0} onPress={sound.hearAgain} />
              <DrainBar s={s} label={t('Your turn is skipped at zero')} />
            </>
          )}
        </>
      }
    >
      <Enter key={stage} y={-24}>
        <Headline center>{title}</Headline>
      </Enter>
      {stage === 'done' ? (
        <Enter scale={0.4} spring={POP} style={{ alignItems: 'center', gap: 16 }}>
          <Hop>
            <Avatar avatar={guesser.avatar} size={148} />
          </Hop>
          <Txt size={19} center>
            {t('Wave at {guesser} to uncover their ears. They hear your recording in reverse.', { guesser: guesser.name })}
          </Txt>
        </Enter>
      ) : (
        <>
          <WordPlate word={word} mirror={back} lit={sound.playing || stage === 'recording'} />
          <Txt size={17} center style={{ minHeight: 48 }}>
            {heard === false ? t('We couldn’t hear you. Try again, a bit louder.') : stage === 'try' ? t('Copy the sounds you just heard. You get one recording.') : ' '}
          </Txt>
        </>
      )}
    </Screen>
  );
}

/** The word in huge letters, as in a mirror when it is heard backwards. */
function WordPlate({ word, mirror, lit }: { word: string; mirror?: boolean; lit?: boolean }) {
  const wide = useWide();
  const lines = word.length > 11 && word.includes(' ') ? word.split(' ').reduce<string[]>((out, w) => {
    const last = out.at(-1);
    if (last !== undefined && widthOf(`${last} ${w}`) < 4.4) out[out.length - 1] = `${last} ${w}`;
    else out.push(w);
    return out;
  }, []) : [word];
  const size = Math.min(84, (wide - 40) / (Math.max(...lines.map(widthOf)) * 1.25));
  return (
    <Enter key={String(mirror)} scale={0.7} spring={POP}>
      <View accessible accessibilityLabel={word} style={{ backgroundColor: C.ink, paddingVertical: 28, alignItems: 'center' }}>
        <View style={{ transform: mirror ? [{ scaleX: -1 }] : undefined }}>
          {lines.map((l) => (
            <Txt key={l} f="l" size={size} c={lit ? C.pop : C.surface} center>
              {l}
            </Txt>
          ))}
        </View>
      </View>
    </Enter>
  );
}

function Guess({ bar, s, speaker, send, pretend, sound }: { bar: Bar; s: RoomState; speaker: Player; send: Send; pretend: boolean; sound: TurnSound }) {
  useCountdown(s.phaseEndsAt);
  return (
    <Stage bar={bar} faces={[speaker]} title={t('What’s the word?')} sub={t('Uncover your ears and listen to {speaker}’s phone. Say your guess out loud.', { speaker: speaker.name })}>
      {pretend && <Button kind="secondary" title={t('Play it once more')} sound={null} disabled={sound.replayed || sound.playing} onPress={sound.replay} />}
      <Button title={t('I said my guess')} onPress={() => send(true)} />
      <DrainBar s={s} label={t('The word shows at zero')} />
    </Stage>
  );
}

/** The word is out. The guesser, who has nothing to win, says whether they had it. */
function Judge({ bar, s, d, role, guesser, send }: { bar: Bar; s: RoomState; d: Data; role: string; guesser: Player; send: Send }) {
  useFeelAt('reveal', 0);
  const mine = role === 'guesser';
  return (
    <Screen
      {...bar}
      style={{ justifyContent: 'center', gap: 20 }}
      footer={
        <>
          {mine && (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button title={t('Got it')} style={{ flex: 1 }} onPress={() => send(true)} />
              <Button title={t('Missed it')} kind="secondary" style={{ flex: 1 }} onPress={() => send(false)} />
            </View>
          )}
          <DrainBar s={s} label={mine ? t('Counts as missed at zero') : t('{guesser} says if they got it', { guesser: guesser.name })} />
        </>
      }
    >
      <Headline center>{mine ? t('Did you say it?') : t('The word was')}</Headline>
      <WordPlate word={d.word!} />
    </Screen>
  );
}

function Answer({ bar, s, d, speaker, guesser, sound }: { bar: Bar; s: RoomState; d: Data; speaker: Player; guesser: Player; sound: TurnSound }) {
  const wide = useWide();
  const r = d.turns.at(-1)!;
  const { laugh } = sound;
  useFeelAt(r.got ? 'correct' : 'wrong', 0, r.said);
  useEffect(() => (r.said ? laugh() : undefined), [r.said, laugh]);
  const title = !r.said ? t('No recording') : r.got ? t(d.team ? 'You got it!' : '+1 {speaker}', { speaker: speaker.name }) : t('Not this time');
  const sub = !r.said ? t('{speaker} didn’t get to say it.', { speaker: speaker.name }) : r.got ? t('{guesser} heard it right.', { guesser: guesser.name }) : t('{guesser} didn’t recognize it.', { guesser: guesser.name });
  return (
    <Screen {...bar} style={{ justifyContent: 'center', gap: 20 }} footer={<DrainBar s={s} label={t('Next word')} />}>
      <View style={{ alignItems: 'center', gap: 8, zIndex: 1 }}>
        {r.got && <Confetti rx={wide * 0.5} ry={170} />}
        <Enter scale={2} spring={POP}>
          <Headline center>{title}</Headline>
        </Enter>
        <Txt size={19} center>
          {sub}
        </Txt>
      </View>
      <WordPlate word={r.word} />
      {/* What the speaker's phone is playing now: first how it should sound, then how it did. */}
      {r.said && (
        <Txt size={17} center style={{ minHeight: 24 }}>
          {sound.playing ? (sound.second ? t('What {speaker} made of it', { speaker: speaker.name }) : t('How it should sound')) : ' '}
        </Txt>
      )}
      {!d.team && <Pips s={s} d={d} />}
    </Screen>
  );
}

/** Every speaker with a square for each point they need. */
export function Pips({ s, d }: { s: RoomState; d: Data }) {
  const speakers = s.players.filter((p) => d.order.includes(p.id));
  return (
    <View style={{ gap: 6 }}>
      {speakers.map((p) => (
        <View key={p.id} accessible accessibilityLabel={`${p.name} ${p.score}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, opacity: p.away ? 0.5 : 1 }}>
          <Avatar avatar={p.avatar} size={speakers.length > 5 ? 28 : 36} />
          <Txt f="m" size={17} lines={1} style={{ flex: 1 }}>
            {p.name}
          </Txt>
          {Array.from({ length: d.target! }, (_, i) => (
            <View key={i} style={{ width: 26, height: 26, backgroundColor: C.line }}>
              {i < p.score && (
                <Enter scale={0.2} spring={POP}>
                  <Badge name="tick" size={26} />
                </Enter>
              )}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}
