import { LANGS, getLang, setLang, t, type Lang } from '../i18n/index.ts';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Pressable, Switch, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { loadProfile, saveProfile } from '../backend/store.ts';
import { feel, loadFxSettings, saveFxSettings } from '../fx/feedback.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Button } from '../ui/Button.tsx';
import { Screen } from '../ui/Screen.tsx';
import { FACE_KEYS, AVATAR_FACES } from '../ui/faces.ts';
import { AVATAR_COLORS, C, F } from '../ui/theme.ts';

export default function ProfileScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [name, setName] = useState('');
  const [face, setFace] = useState(() => FACE_KEYS[Math.floor(Math.random() * FACE_KEYS.length)]);
  const [color, setColor] = useState(() => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]);

  const [fx, setFx] = useState({ sound: true, haptics: true });
  const [lang, pickLang] = useState<Lang>(getLang());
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
      setColor(p.avatar.color);
      if (p.avatar.face) setFace(p.avatar.face);
    });
  }, []);

  const emoji = name.trim().charAt(0).toUpperCase() || '?';
  const save = async () => {
    await saveProfile({ name: name.trim(), avatar: { emoji, color, face } });
    // A new language reloads every screen and lands on home.
    if (lang !== getLang()) return setLang(lang);
    if (next) router.replace(next as any);
    else router.back();
  };

  return (
    <Screen scroll>
      <Text style={{ color: C.text, fontSize: 30, fontFamily: F.display, marginBottom: 20 }}>{t('Make your avatar')}</Text>
      <View style={{ alignItems: 'center', marginBottom: 20 }}>
        <Avatar avatar={{ emoji, color, face }} size={120} />
      </View>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder={t('Your name')}
        placeholderTextColor={C.dim}
        maxLength={16}
        autoCapitalize="words"
        style={{ backgroundColor: C.card, color: C.text, fontSize: 22, fontFamily: F.bold, padding: 16, borderRadius: 14, marginBottom: 20 }}
      />
      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5, marginBottom: 8 }}>{t('CHARACTER')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
        {FACE_KEYS.map((k) => (
          <Pressable key={k} onPress={() => setFace(k)} accessibilityLabel={`Character ${k}`}>
            <Image
              source={AVATAR_FACES[k]}
              style={{ width: 58, height: 58, borderRadius: 29, borderWidth: k === face ? 3 : 0, borderColor: C.accent2, opacity: k === face ? 1 : 0.75 }}
            />
          </Pressable>
        ))}
      </View>
      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5, marginBottom: 8 }}>{t('COLOR')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 }}>
        {AVATAR_COLORS.map((c) => (
          <Pressable key={c} onPress={() => setColor(c)}>
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, borderWidth: c === color ? 4 : 0, borderColor: C.text }} />
          </Pressable>
        ))}
      </View>
      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5, marginBottom: 8 }}>{t('SETTINGS')}</Text>
      {(['sound', 'haptics'] as const).map((k) => (
        <View
          key={k}
          style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 8 }}
        >
          <Text style={{ color: C.text, fontFamily: F.bold, fontSize: 16 }}>{k === 'sound' ? t('Sound effects') : t('Vibration')}</Text>
          <Switch value={fx[k]} onValueChange={(v) => toggleFx(k, v)} trackColor={{ true: C.accent2, false: C.cardHi }} />
        </View>
      ))}
      <Pressable
        onPress={() => router.push('/options')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 8 }}
      >
        <View style={{ flex: 1 }}>
          <Text style={{ color: C.text, fontFamily: F.bold, fontSize: 16 }}>{t('Answer options')}</Text>
          <Text style={{ color: C.dim, fontSize: 13 }}>{t('Turn single options on or off')}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={C.dim} />
      </Pressable>
      <Text style={{ color: C.text, fontFamily: F.display, fontSize: 17, letterSpacing: 0.5, marginBottom: 8, marginTop: 8 }}>{t('LANGUAGE')}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {LANGS.map((l) => (
          <Pressable
            key={l.id}
            onPress={() => pickLang(l.id)}
            style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: l.id === lang ? C.accent2 : C.card }}
          >
            <Text style={{ color: l.id === lang ? C.bg : C.dim, fontFamily: F.heavy }}>{l.label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={{ height: 20 }} />
      <Button title={t('Save')} onPress={save} disabled={!name.trim()} />
    </Screen>
  );
}
