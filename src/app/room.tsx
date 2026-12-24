import { useEffect, useSyncExternalStore } from 'react';
import { ActivityIndicator } from 'react-native';
import { Redirect } from 'expo-router';
import { useGame } from '../backend/store.ts';
import { ensureDecks } from '../backend/customDecks.ts';
import { getDeckVersion, subscribeDecks } from '../game/content.ts';
import { Lobby } from '../screens/Lobby.tsx';
import { Selection } from '../screens/Selection.tsx';
import { QuestionView } from '../screens/QuestionView.tsx';
import { Recap } from '../screens/Recap.tsx';
import { Final } from '../screens/Final.tsx';
import { ReportHost } from '../ui/ReportPhotos.tsx';
import { Screen } from '../ui/Screen.tsx';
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
    if (qids) ensureDecks(qids.split('|'));
  }, [qids]);
  if (!game) return <Redirect href="/" />;
  if (!state) {
    return (
      <Screen style={{ alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={C.text} size="large" />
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
