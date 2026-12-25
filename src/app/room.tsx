import { useEffect, useSyncExternalStore } from 'react';
import { ActivityIndicator } from 'react-native';
import { Redirect, router } from 'expo-router';
import { setGame, useGame } from '../backend/store.ts';
import { ensureDecks } from '../backend/customDecks.ts';
import { getDeckVersion, subscribeDecks } from '../game/content.ts';
import { Lobby } from '../screens/Lobby.tsx';
import { Selection } from '../screens/Selection.tsx';
import { QuestionView } from '../screens/QuestionView.tsx';
import { Recap } from '../screens/Recap.tsx';
import { Final } from '../screens/Final.tsx';
import { ReportHost } from '../ui/ReportPhotos.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { t } from '../i18n/index.ts';
import { C } from '../ui/theme.ts';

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
  useSyncExternalStore(subscribeDecks, getDeckVersion);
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
  if (!game) return <Redirect href="/" />;
  if (!state) {
    return (
      <Screen style={{ alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={C.ink} size="large" />
      </Screen>
    );
  }
  // Taken out by the host, or by starting the game while this phone was asleep.
  if (!state.players.some((p) => p.id === game.playerId)) {
    return (
      <Screen style={{ justifyContent: 'center', gap: 16 }}>
        <Txt f="m" size={24} center>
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
