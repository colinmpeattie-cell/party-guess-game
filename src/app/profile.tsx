import { useEffect, useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { loadProfile, saveProfile } from '../backend/store.ts';
import { feel, loadFxSettings, saveFxSettings } from '../fx/feedback.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { AVATAR_COLORS, AVATAR_EMOJI, C } from '../ui/theme.ts';

export default function ProfileScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState(() => AVATAR_EMOJI[Math.floor(Math.random() * AVATAR_EMOJI.length)]);
  const [color, setColor] = useState(() => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]);

  const [fx, setFx] = useState({ sound: true, haptics: true });
  useEffect(() => {
    loadFxSettings().then(setFx);
  }, []);
  const toggleFx = (k: 'sound' | 'haptics', v: boolean) => {
    const next = { ...fx, [k]: v };
    setFx(next);
    saveFxSettings(next).then(() => v && feel('correct'));
  };

  useEffect(() => {
    loadProfile().then((p) => {
      if (!p) return;
      setName(p.name);
      setEmoji(p.avatar.emoji);
      setColor(p.avatar.color);
    });
  }, []);

  const save = async () => {
    await saveProfile({ name: name.trim(), avatar: { emoji, color } });
    if (next) router.replace(next as any);
    else router.back();
  };

  return (
    <Screen scroll>
      <Text style={{ color: C.text, fontSize: 30, fontWeight: '900', marginBottom: 20 }}>Make your avatar</Text>
      <View style={{ alignItems: 'center', marginBottom: 20 }}>
        <Avatar avatar={{ emoji, color }} size={120} />
      </View>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Your name"
        placeholderTextColor={C.dim}
        maxLength={16}
        autoCapitalize="words"
        style={{ backgroundColor: C.card, color: C.text, fontSize: 22, fontWeight: '700', padding: 16, borderRadius: 14, marginBottom: 20 }}
      />
      <Text style={{ color: C.dim, fontWeight: '800', marginBottom: 8 }}>CHARACTER</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
        {AVATAR_EMOJI.map((e) => (
          <Pressable key={e} onPress={() => setEmoji(e)}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                backgroundColor: e === emoji ? C.cardHi : C.card,
                borderWidth: e === emoji ? 2 : 0,
                borderColor: C.accent2,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 30 }}>{e}</Text>
            </View>
          </Pressable>
        ))}
      </View>
      <Text style={{ color: C.dim, fontWeight: '800', marginBottom: 8 }}>COLOR</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 }}>
        {AVATAR_COLORS.map((c) => (
          <Pressable key={c} onPress={() => setColor(c)}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, borderWidth: c === color ? 4 : 0, borderColor: C.text }} />
          </Pressable>
        ))}
      </View>
      <Text style={{ color: C.dim, fontWeight: '800', marginBottom: 8 }}>SETTINGS</Text>
      {(['sound', 'haptics'] as const).map((k) => (
        <View
          key={k}
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 8 }}
        >
          <Text style={{ color: C.text, fontWeight: '700', fontSize: 16 }}>{k === 'sound' ? 'Sound effects' : 'Vibration'}</Text>
          <Switch value={fx[k]} onValueChange={(v) => toggleFx(k, v)} trackColor={{ true: C.accent2, false: C.cardHi }} />
        </View>
      ))}
      <View style={{ height: 20 }} />
      <Button title="Save" onPress={save} disabled={!name.trim()} />
    </Screen>
  );
}
