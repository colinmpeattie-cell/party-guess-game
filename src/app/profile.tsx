import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { goBack } from '../ui/grow.tsx';
import { loadProfile, saveProfile } from '../backend/store.ts';
import { useAge } from '../backend/age.ts';
import { KID_NAMES } from '../game/kids.ts';
import { allClean } from '../ui/clean.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Badge, Icon } from '../ui/Badge.tsx';
import { Button } from '../ui/Button.tsx';
import { Field } from '../ui/Field.tsx';
import { Row } from '../ui/Row.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Chip, Segmented } from '../ui/Segmented.tsx';
import { Txt } from '../ui/Txt.tsx';
import { EYES, HAIR, ICON_KEYS, SHIRTS, SKIN, STYLES, iconKey, parsePerson, personKey, randomPerson, type Person } from '../ui/faces.ts';
import { AVATAR_COLORS, C, GUTTER, MAX_W } from '../ui/theme.ts';
import { Tap } from '../ui/Tap.tsx';
import { Bump, Enter, POP } from '../ui/motion.tsx';

const PARTS = ['Hair', 'Skin', 'Eyes', 'Shirt', 'Face', 'Background'] as const;
const GAP = 12;

/** Your name, and the person or animal that stands for you. */
export default function ProfileScreen() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const kid = useAge() === 'kid';
  const [name, setName] = useState('');
  const [kind, setKind] = useState<'people' | 'animals'>('people');
  const [person, setPerson] = useState(randomPerson);
  const [animal, setAnimal] = useState(() => ICON_KEYS[Math.floor(Math.random() * ICON_KEYS.length)]!);
  const [color, setColor] = useState(() => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]!);
  const [part, setPart] = useState<(typeof PARTS)[number]>('Hair');

  useEffect(() => {
    loadProfile().then((p) => {
      if (!p) return;
      setName(p.name);
      setColor(p.avatar.color);
      const look = parsePerson(p.avatar.face);
      setKind(look ? 'people' : 'animals');
      if (look) setPerson(look);
      else setAnimal(iconKey(p.avatar.face));
    });
  }, []);

  const emoji = name.trim().charAt(0).toUpperCase() || '?';
  const face = kind === 'people' ? personKey(person) : animal;
  const save = async () => {
    if (!allClean([name])) return;
    await saveProfile({ name: name.trim(), avatar: { emoji, color, face } });
    if (next) router.replace(next as any);
    else goBack();
  };

  const { width, height } = useWindowDimensions();
  const cell = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 3 * GAP) / 4);
  const change = (p: Partial<Person>) => setPerson({ ...person, ...p });
  const looks = (list: { key: string; label: string; face: string; on: boolean; pick: () => void }[]) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
      {list.map((l, i) => (
        <Enter key={l.key} delay={i * 20} scale={0.5}>
          <Tap onPress={l.pick} accessibilityRole="button" accessibilityLabel={l.label} accessibilityState={{ selected: l.on }}>
            <Avatar avatar={{ emoji, color: l.on ? color : C.surface, face: l.face }} size={cell} ring={l.on ? C.ink : undefined} />
            {l.on && (
              <Enter scale={0.2} spring={POP} style={{ position: 'absolute', right: -2, bottom: -2 }}>
                <Badge name="tick" size={28} />
              </Enter>
            )}
          </Tap>
        </Enter>
      ))}
    </View>
  );
  // Six across on every phone.
  const swatch = Math.min(52, Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 5 * GAP) / 6));
  const swatches = (label: string, list: string[], at: number, pick: (i: number) => void) => (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
      {list.map((c, i) => (
        <Tap
          key={c}
          onPress={() => pick(i)}
          accessibilityRole="button"
          accessibilityLabel={`${label} ${i + 1}`}
          accessibilityState={{ selected: i === at }}
          style={{ width: swatch, height: swatch, padding: 3, borderWidth: 3, borderColor: i === at ? C.ink : 'transparent' }}
        >
          <View style={{ flex: 1, backgroundColor: c, borderWidth: 1, borderColor: 'rgba(20,34,74,0.25)', alignItems: 'center', justifyContent: 'center' }}>
            {i === at && (
              <View style={{ width: 24, height: 24, backgroundColor: C.surface, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="tick" size={17} c={C.ink} weight={4} />
              </View>
            )}
          </View>
        </Tap>
      ))}
    </View>
  );
  const styles = looks(STYLES.map(([k, label]) => ({ key: k, label: t(label), face: personKey({ ...person, style: k }), on: person.style === k, pick: () => change({ style: k }) })));
  const background = swatches(t('Background'), AVATAR_COLORS, AVATAR_COLORS.indexOf(color), (i) => setColor(AVATAR_COLORS[i]!));
  const big = height < 700 ? 116 : 156;

  return (
    <Screen
      scroll
      back
      title={t('You')}
      right={
        kind === 'people' && (
          <Tap onPress={() => setPerson(randomPerson())} hitSlop={8} accessibilityRole="button" style={{ minHeight: 44, justifyContent: 'center' }}>
            <Txt f="m" size={16} c={C.ink} lines={1}>
              {t('Surprise me')}
            </Txt>
          </Tap>
        )
      }
      style={{ gap: 16 }}
      footer={<Button title={t('Save')} onPress={save} disabled={!name.trim()} />}
    >
      <Bump on={face + color} by={1.05} style={{ alignSelf: 'center' }}>
        <Avatar avatar={{ emoji, color, face }} size={big} />
      </Bump>
      {kid ? (
        <>
          <Txt f="m" size={24} center>
            {name || t('Pick a name')}
          </Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
            {KID_NAMES.map((n) => (
              <Chip key={n} label={n} on={n === name} onPress={() => setName(n)} />
            ))}
          </View>
        </>
      ) : (
        <Field value={name} onChangeText={setName} placeholder={t('Your name')} accessibilityLabel={t('Your name')} maxLength={16} autoCapitalize="words" big style={{ textAlign: 'center' }} />
      )}
      <Segmented
        value={kind}
        onChange={setKind}
        options={[
          { value: 'people', label: t('People') },
          { value: 'animals', label: t('Animals') },
        ]}
      />
      {kind === 'people' ? (
        <>
          <ScrollView horizontal scrollsToTop={false} showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -GUTTER, flexGrow: 0 }} contentContainerStyle={{ gap: 8, paddingHorizontal: GUTTER }}>
            {PARTS.map((p) => (
              <Chip key={p} label={t(p)} on={p === part} onPress={() => setPart(p)} />
            ))}
          </ScrollView>
          {part === 'Hair' && (
            <>
              {swatches(t('Hair'), HAIR, person.hair, (i) => change({ hair: i }))}
              {styles}
            </>
          )}
          {part === 'Skin' && swatches(t('Skin'), SKIN, person.skin, (i) => change({ skin: i }))}
          {part === 'Eyes' && swatches(t('Eyes'), EYES, person.eyes, (i) => change({ eyes: i }))}
          {part === 'Shirt' && swatches(t('Shirt'), SHIRTS, person.shirt, (i) => change({ shirt: i }))}
          {part === 'Face' && (
            <>
              {looks((['w', 'm'] as const).map((b, i) => ({ key: b, label: `${t('Face')} ${i + 1}`, face: personKey({ ...person, base: b }), on: person.base === b, pick: () => change({ base: b, beard: b === 'm' && person.beard }) })))}
              {person.base === 'm' && <Row title={t('Beard')} on={person.beard} onPress={() => change({ beard: !person.beard })} />}
            </>
          )}
          {part === 'Background' && background}
        </>
      ) : (
        <>
          {background}
          {looks(ICON_KEYS.map((k) => ({ key: k, label: k, face: k, on: k === animal, pick: () => setAnimal(k) })))}
        </>
      )}
    </Screen>
  );
}
