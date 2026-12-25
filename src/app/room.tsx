import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Redirect, router } from 'expo-router';
import { setGame, useGame } from '../backend/store.ts';
import { ensureDecks } from '../backend/customDecks.ts';
import { preloadPictures } from '../backend/preload.ts';
import { count } from '../backend/stats.ts';
import { getDeckVersion, subscribeDecks } from '../game/content.ts';
import { Lobby } from '../screens/Lobby.tsx';
import { Selection } from '../screens/Selection.tsx';
import { QuestionView } from '../screens/QuestionView.tsx';
import { Recap } from '../screens/Recap.tsx';
import { Final } from '../screens/Final.tsx';
import { asksQuestions } from '../games/list.ts';
import { SCREENS } from '../games/screens.tsx';
import { ReportHost } from '../ui/ReportPhotos.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { t } from '../i18n/index.ts';
import { RoomSkeleton } from '../ui/RoomSkeleton.tsx';

export default function Room() {
  return (
    <ReportHost>
      <RoomScreen />
    </ReportHost>
  );
}

function RoomScreen() {
  const { game, state } = useGame();
  // Re-render when a custom deck arrives, and fetch any other player's deck.
  const decks = useSyncExternalStore(subscribeDecks, getDeckVersion);
  const qids = state?.questions.map((q) => q.questionId).join('|') ?? '';
  useEffect(() => {
    if (!qids) return;
    let timer: ReturnType<typeof setTimeout>;
    let left = false;
    // Without a friend's photos the cards show stand-ins, so a failed download is tried again.
    const load = async () => {
      const ok = await ensureDecks(qids.split('|'));
      if (!ok && !left) timer = setTimeout(load, 3000);
    };
    load();
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, [qids]);
  useEffect(() => {
    if (qids) preloadPictures(qids.split('|'));
  }, [qids, decks]);
  // Going from the lobby into the first round is a game started. Rejoining one halfway is not.
  const status = state?.status;
  const was = useRef(status);
  const real = game?.kind === 'online';
  useEffect(() => {
    if (real && was.current === 'lobby' && (status === 'selecting' || status === 'playing')) count('started');
    was.current = status;
  }, [real, status]);
  if (!game) return <Redirect href="/" />;
  if (!state) return <RoomSkeleton />;
  // Taken out by the host, or by starting the game while this phone was asleep.
  if (!state.players.some((p) => p.id === game.playerId)) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <Txt size={20} center>
          {t(state.status === 'lobby' ? 'The host removed you from this room' : 'The game started without you')}
        </Txt>
        <Button
          title={t('Back to home')}
          onPress={() => {
            setGame(null);
            router.replace('/');
          }}
        />
      </Screen>
    );
  }
  // Games that go by steps bring their own screen for the whole game.
  const screens = SCREENS[state.game];
  if (state.status === 'playing' && !asksQuestions(state.game)) {
    return screens ? <screens.Play key={state.game} game={game} s={state} /> : <TooOld />;
  }
  switch (state.status) {
    case 'lobby':
      return <Lobby game={game} s={state} />;
    case 'selecting':
      return <Selection key={`sel-${state.round}`} game={game} s={state} />;
    case 'playing':
      return <QuestionView game={game} s={state} />;
    case 'recap':
      return <Recap key={`recap-${state.round}`} game={game} s={state} />;
    case 'finished':
      return <Final game={game} s={state} />;
  }
}

/** The host picked a game this version of the app doesn't have. */
function TooOld() {
  return (
    <Screen style={{ justifyContent: 'center' }}>
      <Txt size={20} center>
        {t('Update 4cast to play this game.')}
      </Txt>
    </Screen>
  );
}
