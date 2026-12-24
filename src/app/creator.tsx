import { t } from '../i18n/index.ts';
import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { redeemCreatorCode, savedCreatorCode } from '../backend/creatorCodes.ts';
import { Button } from '../ui/Button.tsx';
import { Field } from '../ui/Field.tsx';
import { Screen } from '../ui/Screen.tsx';
import { Txt } from '../ui/Txt.tsx';
import { C } from '../ui/theme.ts';

export default function Creator() {
  const [code, setCode] = useState('');
  const [saved, setSaved] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    savedCreatorCode().then(setSaved);
  }, []);

  const save = async () => {
    setBusy(true);
    try {
      const used = await redeemCreatorCode(code);
      Alert.alert(t('Code added'), t('Thanks! {code} gets credit for sending you.', { code: used }));
      router.back();
    } catch (e) {
      Alert.alert(t('Could not add that code'), t((e as Error).message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen back scroll style={{ gap: 14 }} footer={<Button title={t('Save')} cut={['bl', 'br']} onPress={save} disabled={code.trim().length < 3} busy={busy} />}>
      <Txt f="m" size={34} center>
        {t('Creator code')}
      </Txt>
      <Txt center>{t('Found 4cast through a creator? Type their code so they get the credit.')}</Txt>
      <Field value={code} onChangeText={(v) => setCode(v.replace(/[^a-zA-Z0-9]/g, '').toUpperCase())} accessibilityLabel={t('Creator code')} maxLength={16} autoCapitalize="characters" autoCorrect={false} autoFocus big style={{ textAlign: 'center' }} />
      {!!saved && (
        <Txt c={C.dim} center>
          {t('Using {code}', { code: saved })}
        </Txt>
      )}
    </Screen>
  );
}
