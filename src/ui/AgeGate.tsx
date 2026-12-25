import { useState } from 'react';
import { saveBirthYear } from '../backend/age.ts';
import { isBirthYear } from '../game/kids.ts';
import { t } from '../i18n/index.ts';
import { Button } from './Button.tsx';
import { Field } from './Field.tsx';
import { Screen } from './Screen.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** The first question anyone sees. It must not hint that the answer changes anything. */
export function AgeGate() {
  const [year, setYear] = useState('');
  const [busy, setBusy] = useState(false);
  const ok = isBirthYear(Number(year));
  const next = () => {
    if (!ok || busy) return;
    setBusy(true);
    saveBirthYear(Number(year)).catch(() => setBusy(false));
  };
  return (
    <Screen style={{ justifyContent: 'center', gap: 16 }}>
      <Txt f="m" size={26} center>
        {t('What year were you born?')}
      </Txt>
      <Field
        big
        value={year}
        onChangeText={(v) => setYear(v.replace(/\D/g, '').slice(0, 4))}
        onSubmitEditing={next}
        accessibilityLabel={t('What year were you born?')}
        keyboardType="number-pad"
        maxLength={4}
        autoFocus
        style={{ textAlign: 'center' }}
      />
      <Button title={t('Continue')} onPress={next} disabled={!ok} busy={busy} />
      <Txt size={15} c={C.dim} center>
        {t('Your answer stays on this phone.')}
      </Txt>
    </Screen>
  );
}
