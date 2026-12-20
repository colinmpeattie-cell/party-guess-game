import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { loadProfile, setGame } from '../backend/store.ts';
import type { Profile } from '../backend/types.ts';
import { onlineConfigured, resumeOnline, savedSeat } from '../backend/online.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C } from '../ui/theme.ts';

export default function Home() {
  const [profile, setProfile] = useState<Profile | null | undefined>(undefined);
  const [seat, setSeat] = useState<string | null>(null);
  const [rejoining, setRejoining] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadProfile().then(setProfile);
      savedSeat().then((s) => setSeat(s?.code ?? null));
    }, []),
  );

  const rejoin = async () => {
    setRejoining(true);
    try {
      const g = await resumeOnline();
      if (g) {
        setGame(g);
        router.replace('/room');
      } else setSeat(null);
    } finally {
      setRejoining(false);
    }
  };

  const go = (path: '/host' | '/join' | '/host?practice=1') => {
    if (!profile) router.push({ pathname: '/profile', params: { next: path } });
    else router.push(path);
  };

  return (
    <Screen style={{ justifyContent: 'space-between' }}>
      <View style={{ alignItems: 'flex-end' }}>
        {profile && (
          <Pressable onPress={() => router.push('/profile')} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ color: C.dim, fontWeight: '700' }}>{profile.name}</Text>
            <Avatar avatar={profile.avatar} size={40} />
          </Pressable>
        )}
      </View>

      <View style={{ alignItems: 'center' }}>
        <Text style={{ fontSize: 64 }}>🃏</Text>
        <Text style={{ color: C.text, fontSize: 40, fontWeight: '900', textAlign: 'center' }}>Party Guess</Text>
        <Text style={{ color: C.dim, fontSize: 16, marginTop: 6, textAlign: 'center' }}>
          How well do you really know them?
        </Text>
        <Text style={{ color: C.accent2, fontSize: 12, marginTop: 6, fontWeight: '700' }}>BETA · name and look are placeholders</Text>
      </View>

      <View style={{ gap: 12 }}>
        {seat && onlineConfigured && <Button title={`Rejoin room ${seat}`} onPress={rejoin} busy={rejoining} />}
        <Button title="Host a game" onPress={() => go('/host')} disabled={!onlineConfigured} />
        <Button title="Join a game" kind="secondary" onPress={() => go('/join')} disabled={!onlineConfigured} />
        <Button title="Practice with bots" kind="secondary" onPress={() => go('/host?practice=1')} />
        {!onlineConfigured && (
          <Text style={{ color: C.dim, textAlign: 'center', fontSize: 13 }}>
            Online play turns on once the Supabase keys are added. Practice works now.
          </Text>
        )}
      </View>
    </Screen>
  );
}
