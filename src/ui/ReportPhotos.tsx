import { createContext, useContext, useState, type ReactNode } from 'react';
import { Alert, View } from 'react-native';
import { t } from '../i18n/index.ts';
import { hideDeck, reportQuestion, theirDeck, type Reason } from '../backend/customDecks.ts';
import { isHidden } from '../game/content.ts';
import { Button } from './Button.tsx';
import { Row } from './Row.tsx';
import { Chip } from './Segmented.tsx';
import { Sheet } from './Sheet.tsx';
import { Tap } from './Tap.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

export const REASONS: readonly (readonly [Reason, string])[] = [
  ['sexual', 'Sexual or violent'],
  ['hateful', 'Bullying or hateful'],
  ['private', 'Someone’s private information'],
  ['other', 'Something else'],
];

const Report = createContext<(questionId: string) => void>(() => {});

/** Under a question with another player's photos or typed text. */
export function ReportPhotos({ questionId }: { questionId: string }) {
  const report = useContext(Report);
  const deck = theirDeck(questionId);
  if (!deck || isHidden(deck.id, deck.by)) return null;
  return (
    <Tap onPress={() => report(questionId)} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 }}>
      <Txt f="m" size={15} c={C.dim}>
        {t(deck.typed ? 'Report question' : 'Report photos')}
      </Txt>
    </Tap>
  );
}

/** Holds the report sheet above the room's screens, so it stays open while the game moves on. */
export function ReportHost({ children }: { children: ReactNode }) {
  const [about, setAbout] = useState<string | null>(null);
  return (
    <Report.Provider value={setAbout}>
      {children}
      {about && <ReportSheet about={about} close={() => setAbout(null)} />}
    </Report.Provider>
  );
}

function ReportSheet({ about, close }: { about: string; close: () => void }) {
  const [reason, setReason] = useState<Reason | null>(null);
  const [block, setBlock] = useState(false);
  const [busy, setBusy] = useState(false);
  const deck = theirDeck(about);
  const maker = deck?.by;

  const send = async () => {
    if (!reason) return;
    setBusy(true);
    await hideDeck(about.split('.')[0]!, block ? maker : undefined);
    const sent = await reportQuestion(about, reason);
    close();
    if (sent) Alert.alert(t('Thanks for telling us'), t('It is hidden on this phone and we will look at it.'));
    else Alert.alert(t('The report was not sent'), t('It is hidden on this phone, but we did not get your report.'));
  };

  return (
    <Sheet close={close}>
      <Txt f="m" size={26} center>
        {t(deck?.typed ? 'Report question' : 'Report photos')}
      </Txt>
      <Txt center>{t('We hide it on your phone right away. What is wrong with it?')}</Txt>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {REASONS.map(([id, label]) => (
          <Chip key={id} label={t(label)} on={reason === id} onPress={() => setReason(id)} />
        ))}
      </View>
      {!!maker && <Row title={t('Block this person')} sub={t('Hides every photo and question they add')} on={block} onPress={() => setBlock(!block)} />}
      <Button title={t('Send report')} onPress={send} disabled={!reason} busy={busy} />
      <Button title={t('Cancel')} kind="ghost" onPress={close} />
    </Sheet>
  );
}
