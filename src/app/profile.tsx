import { LANGS, getLang, setLang, t, type Lang } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { loadProfile, saveProfile } from '../backend/store.ts';
import { feel, fxSettings, loadFxSettings, saveFxSettings } from '../fx/feedback.ts';
import { refreshMusic } from '../fx/music.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Badge, Pix } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Field } from '../ui/Field.tsx';
import { Plate } from '../ui/Plate.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Chip } from '../ui/Segmented.tsx';
import { Txt } from '../ui/Txt.tsx';
import { ICON_KEYS, iconKey } from '../ui/faces.ts';
import { AVATAR_COLORS, C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';
import { Bump, Enter, POP } from '../ui/motion.tsx';

const FX = [
  ['sound', 'Sound effects'],
  ['music', 'Music'],
  ['haptics', 'Vibration'],
] as const;

export default function ProfileScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const [name, setName] = useState('');
  const [face, setFace] = useState(() => ICON_KEYS[Math.floor(Math.random() * ICON_KEYS.length)]);
  const [color, setColor] = useState(() => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]);

  const [fx, setFx] = useState({ ...fxSettings });
  const [lang, pickLang] = useState<Lang>(getLang());
  useEffect(() => {
    loadFxSettings().then(setFx);
  }, []);
  const toggleFx = (k: keyof typeof fxSettings, v: boolean) => {
    const next = { ...fx, [k]: v };
    setFx(next);
    saveFxSettings(next).then(() => (k === 'music' ? refreshMusic() : v && feel('correct')));
  };

  useEffect(() => {
    loadProfile().then((p) => {
      if (!p) return;
      setName(p.name);
      setColor(p.avatar.color);
      setFace(iconKey(p.avatar.face));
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

  const { width } = useWindowDimensions();
  const cell = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 18) / 4);
  return (
    <Screen scroll back right={<Txt size={24}>{t('You')}</Txt>} style={{ gap: 14 }} footer={<Button title={t('Save')} cut={['bl', 'br']} onPress={save} disabled={!name.trim()} />}>
      <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
        <Bump on={face + color}>
          <Avatar avatar={{ emoji, color, face }} size={104} ring={C.text} />
        </Bump>
        <View style={{ flex: 1, gap: 6 }}>
          <Txt c={C.dim}>{t('Your name')}</Txt>
          <Field value={name} onChangeText={setName} accessibilityLabel={t('Your name')} maxLength={16} autoCapitalize="words" big />
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {ICON_KEYS.map((k, i) => (
          <Enter key={k} delay={i * 22} scale={0.4}>
            <Tap onPress={() => setFace(k)} accessibilityRole="button" accessibilityLabel={k} accessibilityState={{ selected: k === face }}>
              <Avatar avatar={{ emoji, color: k === face ? color : '#1B7A80', face: k }} size={cell} ring={k === face ? C.text : undefined} />
              {k === face && (
                <Enter scale={0.2} spring={POP} style={{ position: 'absolute', right: -2, bottom: -2 }}>
                  <Badge name="tick" face={C.lime} />
                </Enter>
              )}
            </Tap>
          </Enter>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {AVATAR_COLORS.map((c) => (
          <Tap
            key={c}
            onPress={() => setColor(c)}
            accessibilityRole="button"
            accessibilityLabel={t('COLOR')}
            accessibilityState={{ selected: c === color }}
            style={{ flex: 1, height: 46, backgroundColor: c, borderWidth: 3, borderRadius: 3, borderColor: c === color ? C.text : C.ink, alignItems: 'center', justifyContent: 'center' }}
          >
            {c === color && <Pix name="tick" px={2} />}
          </Tap>
        ))}
      </View>
      <Txt size={26} shadow style={{ marginTop: 8 }}>
        {t('Settings')}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {FX.map(([k, label]) => (
          <Tap key={k} style={{ flexGrow: 1, flexBasis: '45%' }} onPress={() => toggleFx(k, !fx[k])} accessibilityRole="switch" accessibilityState={{ checked: fx[k] }} accessibilityLabel={t(label)}>
            <Plate face={fx[k] ? C.plate : C.inset} inner={{ minHeight: 46, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
              <Txt c={fx[k] ? C.text : C.dim} lines={1} style={{ flexShrink: 1 }}>
                {t(label)}
              </Txt>
              <Badge name={fx[k] ? 'tick' : 'cross'} face={fx[k] ? C.lime : C.dim} size={22} />
            </Plate>
          </Tap>
        ))}
      </View>
      <Tap onPress={() => router.push('/options')} accessibilityRole="button">
        <Plate face={C.plate} inner={{ paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Txt size={23}>{t('Answer options')}</Txt>
            <Txt size={18} c={C.dim}>
              {t('Turn single options on or off')}
            </Txt>
          </View>
          <Pix name="right" px={2.4} c={C.gold} />
        </Plate>
      </Tap>
      <Txt size={26} shadow style={{ marginTop: 8 }}>
        {t('Language')}
      </Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {LANGS.map((l) => (
          <Chip key={l.id} label={l.label} on={l.id === lang} onPress={() => pickLang(l.id)} />
        ))}
      </View>
    </Screen>
  );
}
