import { useCallback, useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import Constants from 'expo-constants';
import { Image } from 'expo-image';
import { LANGS, setLang, t, useLang } from '../i18n/index.ts';
import { loadHidden, showHidden } from '../backend/customDecks.ts';
import { useAge } from '../backend/age.ts';
import { ADS_HERE, changeConsent, loadAdChoices, setPersonalAds, useAdChoices } from '../backend/ads.ts';
import { CAN_CHANGE_ICON, appIcon, setAppIcon } from '../backend/appIcon.ts';
import { TESTING } from '../backend/testRoom.ts';
import { savedCreatorCode } from '../backend/creatorCodes.ts';
import { loadProfile } from '../backend/store.ts';
import type { Profile } from '../backend/types.ts';
import { CONTACT_EMAIL, TERMS_URL, reviewUrl } from '../config.ts';
import { feel, fxSettings, loadFxSettings, saveFxSettings } from '../fx/feedback.ts';
import { refreshMusic } from '../fx/music.ts';
import { Avatar } from '../ui/Avatar.tsx';
import { Group, Row } from '../ui/Row.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Chip } from '../ui/Segmented.tsx';
import { Txt } from '../ui/Txt.tsx';
import { invite, open } from '../ui/links.ts';
import { C, LOOK_IDS, lookColors, type Look } from '../ui/theme.ts';
import { setLook, useLook } from '../ui/look.ts';
import { Tap } from '../ui/Tap.tsx';

const LOOK_NAMES: Record<Look, string> = { orange: 'Orange', blue: 'Baby blue', pink: 'Light pink' };

const ICONS: Record<Look, number> = { orange: require('../../assets/icon.png'), blue: require('../../assets/icon-blue.png'), pink: require('../../assets/icon-pink.png') };

const FX = [
  ['sound', 'Sound effects'],
  ['music', 'Music'],
  ['haptics', 'Vibration'],
] as const;

export default function Settings() {
  const lang = useLang();
  const look = useLook();
  const age = useAge();
  const kid = age === 'kid';
  const ads = useAdChoices();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [icon, setIcon] = useState<Look>(appIcon);
  const [hiding, setHiding] = useState(false);
  const [fx, setFx] = useState({ ...fxSettings });

  useFocusEffect(
    useCallback(() => {
      loadProfile().then(setProfile);
      savedCreatorCode().then(setCode);
      loadHidden().then((h) => setHiding(h.decks.length + h.makers.length > 0));
    }, []),
  );
  useEffect(() => {
    loadFxSettings().then(setFx);
    loadAdChoices().catch((e) => console.warn('no ad choices', e));
  }, []);

  const toggle = (k: keyof typeof fxSettings) => {
    const next = { ...fx, [k]: !fx[k] };
    setFx(next);
    saveFxSettings(next).then(() => (k === 'music' ? refreshMusic() : next[k] && feel('correct')));
  };

  const adsFailed = () => Alert.alert(t('Could not change that'), t('Check your internet and try again.'));

  const unhide = () =>
    Alert.alert(t('Show hidden decks again?'), t('This brings back every deck and person you hid.'), [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Show them'), onPress: () => showHidden().then(() => setHiding(false)) },
    ]);

  return (
    <Screen scroll back title={t('Settings')} style={{ gap: 16 }}>
      <Row
        title={profile?.name ?? t('Make your player')}
        sub={t('Your name and character')}
        icon={profile && <Avatar avatar={profile.avatar} size={48} />}
        onPress={() => router.push('/profile')}
      />

      <Group title={t('Game')}>
        {FX.map(([k, label]) => (
          <Row key={k} title={t(label)} on={fx[k]} onPress={() => toggle(k)} />
        ))}
        <Row title={t('Answer options')} sub={t('Turn single options on or off')} onPress={() => router.push('/options')} />
        {hiding && <Row title={t('Hidden decks')} sub={t('Show the decks and people you hid')} onPress={unhide} />}
      </Group>

      <Group title={t('Colors')}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {LOOK_IDS.map((l) => {
            const c = lookColors(l);
            const on = l === look;
            return (
              // Like the language, this reloads every screen and lands on home.
              <Tap key={l} onPress={() => !on && setLook(l)} accessibilityRole="button" accessibilityLabel={t(LOOK_NAMES[l])} accessibilityState={{ selected: on }} style={{ flex: 1, gap: 8 }}>
                <View style={{ height: 84, backgroundColor: c.bg, borderWidth: 5, borderColor: on ? C.ink : C.surface, flexDirection: 'row', alignItems: 'flex-end' }}>
                  {[c.ink, c.surface, c.pop].map((x) => (
                    <View key={x} style={{ flex: 1, height: 26, backgroundColor: x }} />
                  ))}
                </View>
                <Txt f="m" size={16} center lines={1}>
                  {t(LOOK_NAMES[l])}
                </Txt>
              </Tap>
            );
          })}
        </View>
      </Group>

      {CAN_CHANGE_ICON && (
        <Group title={t('App icon')}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {LOOK_IDS.map((l) => (
              <Tap key={l} onPress={() => l !== icon && setAppIcon(l).then(() => setIcon(l), (e) => console.warn('no new icon', e))} accessibilityRole="button" accessibilityLabel={t(LOOK_NAMES[l])} accessibilityState={{ selected: l === icon }} style={{ flex: 1, alignItems: 'center' }}>
                <View style={{ borderWidth: 5, borderColor: l === icon ? C.ink : C.bg }}>
                  <Image source={ICONS[l]} style={{ width: 84, height: 84 }} />
                </View>
              </Tap>
            ))}
          </View>
        </Group>
      )}

      <Group title={t('Language')}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {LANGS.map((l) => (
            // Changing the language reloads every screen and lands on home.
            <Chip key={l.id} label={l.label} on={l.id === lang} onPress={() => l.id !== lang && setLang(l.id)} />
          ))}
        </View>
      </Group>

      <Group title={t('Friends')}>
        <Row title={t('Invite friends')} onPress={() => invite()} />
        {!kid && <Row title={t('Creator code')} sub={code ? t('Using {code}', { code }) : t('Did a creator send you? Add their code.')} onPress={() => router.push('/creator')} />}
        {!!reviewUrl && <Row title={t('Rate 4cast')} onPress={() => open(reviewUrl)} />}
      </Group>

      {ADS_HERE && (age === 'adult' || ads.consentForm) && (
        <Group title={t('Ad choices')}>
          {age === 'adult' && <Row title={t('Personalized ads')} sub={t('Google picks ads you may care about more')} on={ads.personal} onPress={() => setPersonalAds(!ads.personal).catch(adsFailed)} />}
          {ads.consentForm && <Row title={t('Consent choices')} onPress={() => changeConsent().catch(adsFailed)} />}
        </Group>
      )}

      <Group title={t('Help')}>
        <Row title={t('How to play')} onPress={() => router.push('/how')} />
        {/* Only in test builds, so one person can try a whole game. */}
        {TESTING && <Row title="Play with fake players" onPress={() => router.push('/host')} />}
        {!!CONTACT_EMAIL && <Row title={t('Contact us')} sub={CONTACT_EMAIL} onPress={() => open(`mailto:${CONTACT_EMAIL}?subject=4cast`)} />}
        <Row title={t('Privacy')} onPress={() => router.push('/privacy')} />
        <Row title={t('Terms of use')} onPress={() => open(TERMS_URL)} />
      </Group>

      <Txt size={15} c={C.dim} center>
        {`4cast ${Constants.expoConfig?.version ?? ''}`}
      </Txt>
    </Screen>
  );
}
