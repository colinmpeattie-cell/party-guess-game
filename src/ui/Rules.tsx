import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { isUnder13 } from '../backend/age.ts';
import { t } from '../i18n/index.ts';
import { TERMS_URL } from '../config.ts';
import { Button } from './Button.tsx';
import { Plate } from './Plate.tsx';
import { Txt } from './Txt.tsx';
import { open } from './links.ts';

const KEY = 'rulesAgreed.v1';

type Access = 'loading' | 'young' | 'ask' | 'ok';

/** Whether this player may add their own photos and questions. Pass false while the feature is locked, so nobody is asked early. */
export function useOwnContent(wanted = true): [Access, () => void] {
  const [access, setAccess] = useState<Access>('loading');
  useEffect(() => {
    if (!wanted) return;
    Promise.all([isUnder13(), AsyncStorage.getItem(KEY)]).then(([young, agreed]) => setAccess(young ? 'young' : agreed ? 'ok' : 'ask'));
  }, [wanted]);
  return [access, () => AsyncStorage.setItem(KEY, '1').then(() => setAccess('ok'))];
}

/** Shown before a player's first photo deck or typed question, which the app stores require. Players under 13 can't add any. */
export function Rules({ access, onAgree }: { access: Access; onAgree: () => void }) {
  if (access === 'young') {
    return (
      <Plate inner={{ padding: 14 }}>
        <Txt>{t('Adding your own photos and questions is for players 13 and up.')}</Txt>
      </Plate>
    );
  }
  if (access !== 'ask') return null;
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
