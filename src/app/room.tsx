import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useGame } from '../backend/store.ts';
import { Lobby } from '../screens/Lobby.tsx';
import { Selection } from '../screens/Selection.tsx';
import { QuestionView } from '../screens/QuestionView.tsx';
import { Recap } from '../screens/Recap.tsx';
import { Final } from '../screens/Final.tsx';
import { C } from '../ui/theme.ts';

export default function Room() {
  const { game, state } = useGame();
  if (!game) return <Redirect href="/" />;
  if (!state) {
    return (
      <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={C.text} size="large" />
      </View>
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
