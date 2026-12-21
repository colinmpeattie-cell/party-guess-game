import { t } from '../i18n/index.ts';
import { Image } from 'expo-image';
import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { loadProfile, setGame } from '../backend/store.ts';
import type { Profile } from '../backend/types.ts';
import { onlineConfigured, resumeOnline, savedSeat } from '../backend/online.ts';
import { useOwnership } from '../backend/purchases.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { C } from '../ui/theme.ts';

export default function Home() {
  const owned = useOwnership();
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
        <Image source={require('../../assets/logo.png')} style={{ width: 120, height: 120, borderRadius: 28, marginBottom: 8 }} />
        <Text style={{ color: C.text, fontSize: 40, fontWeight: '900', textAlign: 'center' }}>4cast</Text>
        <Text style={{ color: C.dim, fontSize: 16, marginTop: 6, textAlign: 'center' }}>
          {t('How well do you really know them?')}
        </Text>
      </View>

      <View style={{ gap: 12 }}>
        {seat && onlineConfigured && <Button title={t('Rejoin room {code}', { code: seat })} onPress={rejoin} busy={rejoining} />}
        <Button title={t('Host a game')} onPress={() => go('/host')} disabled={!onlineConfigured} />
        <Button title={t('Join a game')} kind="secondary" onPress={() => go('/join')} disabled={!onlineConfigured} />
        <Button title={t('Practice with bots')} kind="secondary" onPress={() => go('/host?practice=1')} />
        <Button title={t('Your photo decks')} kind="ghost" onPress={() => router.push('/decks')} />
        <Button title={owned.plus ? t('4cast+ member') : t('Get 4cast+')} kind="ghost" onPress={() => router.push('/shop')} />
        {!onlineConfigured && (
          <Text style={{ color: C.dim, textAlign: 'center', fontSize: 13 }}>
            {t('Online play turns on once the Supabase keys are added. Practice works now.')}
          </Text>
        )}
      </View>
    </Screen>
  );
}
