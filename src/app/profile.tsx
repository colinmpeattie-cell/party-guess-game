import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { loadProfile, saveProfile } from '../backend/store.ts';
import { useAge } from '../backend/age.ts';
import { KID_NAMES } from '../game/kids.ts';
import { allClean } from '../ui/clean.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Badge, Pix } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Field } from '../ui/Field.tsx';
import { Chip } from '../ui/Segmented.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { ICON_KEYS, iconKey } from '../ui/faces.ts';
import { AVATAR_COLORS, C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';
import { Bump, Enter, POP } from '../ui/motion.tsx';

export default function ProfileScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const kid = useAge() === 'kid';
  const [name, setName] = useState('');
  const [face, setFace] = useState(() => ICON_KEYS[Math.floor(Math.random() * ICON_KEYS.length)]);
  const [color, setColor] = useState(() => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]);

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
    if (!allClean([name])) return;
    await saveProfile({ name: name.trim(), avatar: { emoji, color, face } });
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
          <Txt c={C.dim}>{kid ? t('Pick a name') : t('Your name')}</Txt>
          {kid ? <Txt size={30}>{name}</Txt> : <Field value={name} onChangeText={setName} accessibilityLabel={t('Your name')} maxLength={16} autoCapitalize="words" big />}
        </View>
      </View>
      {kid && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {KID_NAMES.map((n) => (
            <Chip key={n} label={n} on={n === name} onPress={() => setName(n)} />
          ))}
        </View>
      )}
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
    </Screen>
  );
}
