import { t } from '../i18n/index.ts';
import { View } from 'react-native';
import { CONTACT_EMAIL } from '../config.ts';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C } from '../ui/theme.ts';

// Keep this true. If the app starts to save or send something new, say so here.
const PARTS = [
  ['The short version', 'You don’t need an account. We don’t sell your information, and we don’t track you across other apps.'],
  ['When you play', 'Your player name, character, picks, guesses and scores go to our game server so the other phones can show them. Don’t use your full name if you want to stay private. Rooms more than a day old are cleared when someone starts a new one.'],
  ['Your own decks and questions', 'Photos you add to a deck are uploaded so the people you play with can see them. Anyone who has a deck’s web address can open its photos. Deleting a deck also removes its photos from our server. Questions you type go to our game server when you host a game with them. Your decks and typed questions carry a random ID, so players can hide everything from one person. If you report something, we get the photos or the question, the reason and a random ID for your phone.'],
  ['Purchases', 'Apple handles your payment, so we never see your card. RevenueCat, the service that checks purchases for us, receives your purchase history and a random ID.'],
  ['Creator codes', 'If you enter a creator’s code, we save that code with a random ID so we can count how many players each creator brought.'],
  ['What stays on your phone', 'Your settings, category picks and recent questions stay on your phone. The camera is only used to scan a room’s QR code.'],
  ['Who helps us run 4cast', 'Supabase runs our game server and stores the photos. It works for us and may only use this information to do that.'],
] as const;

export default function Privacy() {
  return (
    <Screen scroll back right={t('Privacy')} style={{ gap: 18 }}>
      {PARTS.map(([title, body]) => (
        <View key={title} style={{ gap: 6 }}>
          <Txt f="m">{t(title)}</Txt>
          <Txt style={{ lineHeight: 26 }}>{t(body)}</Txt>
        </View>
      ))}
      {!!CONTACT_EMAIL && (
        <View style={{ gap: 6 }}>
          <Txt f="m">{t('Questions, or want something removed?')}</Txt>
          <Txt>{t('Write to {email}.', { email: CONTACT_EMAIL })}</Txt>
        </View>
      )}
      <Txt size={18} c={C.dim}>
        {t('Last updated {date}', { date: '2026-12-24' })}
      </Txt>
    </Screen>
  );
}
