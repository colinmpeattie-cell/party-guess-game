import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router } from 'expo-router';
import * as Linking from 'expo-linking';
import QRCode from 'react-native-qrcode-svg';
import type { RoomState } from '../game/types.ts';
import type { GameBackend } from '../backend/types.ts';
import { startError } from '../game/engine.ts';
import { pickGameQuestions } from '../game/content.ts';
import { setGame } from '../backend/store.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Segmented } from '../ui/Segmented.tsx';
import { C } from '../ui/theme.ts';

export function Lobby({ game, s }: { game: GameBackend; s: RoomState }) {
  const isHost = s.hostId === game.playerId;
  const [busy, setBusy] = useState(false);
  const err = startError(s);
  const joinUrl = Linking.createURL('join', { queryParams: { code: s.code } });

  const start = async () => {
    setBusy(true);
    try {
      await game.startGame(pickGameQuestions());
    } catch (e: any) {
      Alert.alert('Could not start', e.message ?? String(e));
    } finally {
      setBusy(false);
    }
  };

  const leave = () => {
    setGame(null);
    router.replace('/');
  };

  return (
    <Screen scroll style={{ gap: 16 }}>
      {game.kind === 'online' ? (
        <View style={{ alignItems: 'center', backgroundColor: C.card, borderRadius: 20, padding: 18 }}>
          <Text style={{ color: C.dim, fontWeight: '800' }}>ROOM CODE</Text>
          <Text style={{ color: C.text, fontSize: 60, fontWeight: '900', letterSpacing: 12 }}>{s.code}</Text>
          <View style={{ backgroundColor: '#fff', padding: 10, borderRadius: 12, marginTop: 6 }}>
            <QRCode value={joinUrl} size={150} />
          </View>
          <Text style={{ color: C.dim, fontSize: 12, marginTop: 8, textAlign: 'center' }}>
            Friends tap Join and type the code, or scan this.
          </Text>
        </View>
      ) : (
        <View style={{ alignItems: 'center', backgroundColor: C.card, borderRadius: 20, padding: 18 }}>
          <Text style={{ color: C.text, fontSize: 26, fontWeight: '900' }}>🤖 Practice room</Text>
          <Text style={{ color: C.dim, marginTop: 4, textAlign: 'center' }}>Bots pick at random and guess right about half the time.</Text>
        </View>
      )}

      <Text style={{ color: C.dim, fontWeight: '800' }}>MODE</Text>
      <Segmented
        value={s.mode}
        disabled={!isHost || game.kind === 'practice'}
        onChange={(m) => game.setMode(m).catch((e) => Alert.alert('Could not change mode', e.message))}
        options={[
          { value: 'party', label: 'Party', sub: '3 to 8' },
          { value: 'duos', label: 'Duos', sub: '2 players' },
        ]}
      />

      <Text style={{ color: C.dim, fontWeight: '800' }}>PLAYERS ({s.players.length}/{s.mode === 'duos' ? 2 : 8})</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
        {s.players.map((p) => (
          <View key={p.id} style={{ alignItems: 'center', width: 72 }}>
            <Avatar avatar={p.avatar} size={56} ring={p.id === game.playerId ? C.accent2 : undefined} />
            <Text style={{ color: C.text, fontWeight: '700', marginTop: 4 }} numberOfLines={1}>
              {p.name}
            </Text>
            {p.isHost && <Text style={{ color: C.gold, fontSize: 11, fontWeight: '800' }}>HOST</Text>}
          </View>
        ))}
      </View>

      <View style={{ flex: 1 }} />
      {isHost ? (
        <>
          {err && <Text style={{ color: C.dim, textAlign: 'center' }}>{err}</Text>}
          <Button title="Start game" onPress={start} disabled={!!err} busy={busy} />
        </>
      ) : (
        <Text style={{ color: C.dim, textAlign: 'center', fontSize: 16 }}>Waiting for the host to start…</Text>
      )}
      <Button title="Leave" kind="ghost" onPress={leave} />
    </Screen>
  );
}
