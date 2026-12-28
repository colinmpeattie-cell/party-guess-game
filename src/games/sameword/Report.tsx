import { useState } from 'react';
import { View } from 'react-native';
import { reportWords, type Reason } from './reportWords.ts';
import type { Player } from '../../game/types.ts';
import { t } from '../../i18n/index.ts';
import { Button } from '../../ui/Button.tsx';
import { REASONS } from '../../ui/ReportPhotos.tsx';
import { Chip } from '../../ui/Segmented.tsx';
import { Sheet } from '../../ui/Sheet.tsx';
import { Tap } from '../../ui/Tap.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { C } from '../../ui/theme.ts';
import { cover } from './words.tsx';

export function ReportLink({ onPress }: { onPress: () => void }) {
  return (
    <Tap onPress={onPress} accessibilityRole="button" style={{ alignSelf: 'center', minHeight: 44, justifyContent: 'center', paddingHorizontal: 16 }}>
      <Txt f="m" size={15} c={C.dim}>
        {t('Report a word')}
      </Txt>
    </Tap>
  );
}

/** Reports a player's words and covers them on this phone. `about`: whose words are on screen. */
export function ReportSheet({ about, close }: { about: Player[]; close: () => void }) {
  const [who, setWho] = useState(about.length === 1 ? about[0]!.id : null);
  const [reason, setReason] = useState<Reason | null>(null);
  const [busy, setBusy] = useState(false);
  // Null until it was sent, then whether it reached us.
  const [sent, setSent] = useState<boolean | null>(null);

  const send = async () => {
    if (!who || !reason) return;
    setBusy(true);
    cover(who);
    setSent(await reportWords(who, reason));
    setBusy(false);
  };

  if (sent !== null) {
    return (
      <Sheet close={close}>
        <Txt f="m" size={26} center>
          {t(sent ? 'Thanks for telling us' : 'The report was not sent')}
        </Txt>
        <Txt center>{t(sent ? 'It is hidden on this phone and we will look at it.' : 'It is hidden on this phone, but we did not get your report.')}</Txt>
        <Button title={t('Close')} onPress={close} />
      </Sheet>
    );
  }
  return (
    <Sheet close={close}>
      <Txt f="m" size={26} center>
        {t('Report a word')}
      </Txt>
      <Txt center>{t('We hide this player’s words on your phone right away. What is wrong with them?')}</Txt>
      {about.length > 1 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
          {about.map((p) => (
            <Chip key={p.id} label={p.name} on={who === p.id} onPress={() => setWho(p.id)} />
          ))}
        </View>
      )}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {REASONS.map(([id, label]) => (
          <Chip key={id} label={t(label)} on={reason === id} onPress={() => setReason(id)} />
        ))}
      </View>
      <Button title={t('Send report')} onPress={send} disabled={!who || !reason} busy={busy} />
      <Button title={t('Cancel')} kind="ghost" onPress={close} />
    </Sheet>
  );
}
