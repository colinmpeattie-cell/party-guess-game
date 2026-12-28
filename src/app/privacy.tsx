import { t } from '../i18n/index.ts';
import { View } from 'react-native';
import { CONTACT_EMAIL, PRIVACY_URL, TERMS_URL } from '../config.ts';
import { Row } from '../ui/Row.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { open } from '../ui/links.ts';
import { C } from '../ui/theme.ts';

// Keep this true. If the app starts to save or send something new, say so here.
const PARTS = [
  ['The short version', 'You don’t need an account. The free game shows ads from Google. They are only personalized if you are 18 or over and say yes.'],
  ['When you play', 'Your player name, character, picks, guesses and scores go to our game server so the other phones can show them. They are not private while the room exists, so use a nickname. Rooms more than a day old are deleted when anyone starts a new one.'],
  ['The daily game', 'Your 10 answers go to our server with a random ID and no name. Other players only see totals. After 30 days we delete your answers and keep only the totals.'],
  ['Your own decks and questions', 'Photos you add to a deck are uploaded so the people you play with can see them. Anyone who has a deck’s web address can open its photos. Deleting a deck also removes its photos from our server. Questions you type go to our game server when you host a game with them. Your decks and typed questions carry a random ID, so players can hide everything from one person. If you report something, we get the photos or the question, the reason and a random ID for your phone. If you lose your phone or delete the app, your uploaded decks stay on our server. Write to us and we will remove them.'],
  ['Your voice', 'Say It Backwards uses the microphone, only while you record a word and only after you say yes. The recording stays on your phone, never goes to our server and is deleted after your turn. If the app closes during a turn, it is deleted the next time you play that game. Players under 13 don’t get this game.'],
  ['Purchases', 'Apple or Google handles your payment, so we never see your card. RevenueCat, the service that checks purchases for us, receives your purchase history, a random ID and your country.'],
  ['Ads', 'Google shows the ads. For players 18 and over who allow it, Google can use what they do in other apps to choose them. Ads for players under 18 are not personalized, and for under 13s the phone’s advertising ID is not sent. Google gets your age group, a rough location, and the ads you see and tap. Change this any time in Ad choices, in Settings.'],
  ['Creator codes', 'If you enter a creator’s code, we save that code with a random ID so we can count how many players each creator brought.'],
  ['Counting games', 'To see where people stop playing, we count the days a phone opened 4cast and how many games it started and finished, with a random ID. We don’t save names or answers with it, and we delete it after a year. We don’t count players under 13, or phones set to a time zone in Europe.'],
  ['What stays on your phone', 'Your settings, category picks, recent questions and the names you have played with stay on your phone. The camera is only used to scan a room’s QR code.'],
  ['Who helps us run 4cast', 'Supabase runs our game server and stores the photos. RevenueCat checks purchases. Like any online service, they see your internet address when your phone connects. They work for us and may only use this information to do that.'],
  ['Children', 'Players under 13 pick a name from a list. They can’t add photos, type questions or buy anything, and their rooms use only our own decks. The birth year stays on the phone. Parents can write to us to ask what we have or have it deleted.'],
] as const;

export default function Privacy() {
  return (
    <Screen scroll back title={t('Privacy')} style={{ gap: 16 }}>
      {PARTS.map(([title, body]) => (
        <View key={title} style={{ gap: 8 }}>
          <Txt f="m">{t(title)}</Txt>
          <Txt style={{ lineHeight: 25 }}>{t(body)}</Txt>
        </View>
      ))}
      {!!CONTACT_EMAIL && (
        <View style={{ gap: 8 }}>
          <Txt f="m">{t('Questions, or want something removed?')}</Txt>
          <Txt>{t('Write to {email}.', { email: CONTACT_EMAIL })}</Txt>
        </View>
      )}
      {!!PRIVACY_URL && (
        <View style={{ gap: 8 }}>
          <Row title={t('Full privacy policy')} onPress={() => open(PRIVACY_URL)} />
          <Row title={t('Terms of use')} onPress={() => open(TERMS_URL)} />
        </View>
      )}
      <Txt size={15} c={C.dim}>
        {t('Last updated {date}', { date: '2026-12-28' })}
      </Txt>
    </Screen>
  );
}
