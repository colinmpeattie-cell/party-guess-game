import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { t } from '../i18n/index.ts';
import { TERMS_URL } from '../config.ts';
import { Button } from './Button.tsx';
import { Plate } from './Plate.tsx';
import { Txt } from './Txt.tsx';
import { open } from './links.ts';

const KEY = 'rulesAgreed.v1';

/** Whether this player agreed to the rules for their own photos and questions. Undefined while loading. */
export function useAgreed(): [boolean | undefined, () => void] {
  const [agreed, setAgreed] = useState<boolean>();
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => setAgreed(!!v));
  }, []);
  return [agreed, () => AsyncStorage.setItem(KEY, '1').then(() => setAgreed(true))];
}

/** Shown once, before a player's first photo deck or typed question. The app stores require it. */
export function Rules({ onAgree }: { onAgree: () => void }) {
  return (
    <Plate cut={['tl', 'br']} inner={{ padding: 14, gap: 12 }}>
      <Txt size={25} shadow>
        {t('Before you add your own')}
      </Txt>
      <Txt style={{ lineHeight: 26 }}>
        {t('Only add photos and questions you have the right to use, and only show people who said yes. Nothing sexual, hateful, cruel or private. We remove what breaks the rules.')}
      </Txt>
      <Button title={t('Read the terms')} kind="ghost" small onPress={() => open(TERMS_URL)} />
      <Button title={t('I agree')} onPress={onAgree} />
    </Plate>
  );
}
