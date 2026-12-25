import { View } from 'react-native';
import { router } from 'expo-router';
import { t } from '../i18n/index.ts';
import { useAge } from '../backend/age.ts';
import { useOwnership } from '../backend/purchases.ts';
import { optionArt } from '../game/content.ts';
import { Button } from './Button.tsx';
import { Stage } from './OptionCard.tsx';
import { Plate } from './Plate.tsx';
import { Txt } from './Txt.tsx';

const TASTE = ['travel/kyoto', 'cars/supercar', 'coffee/latte'];

/** The 4cast+ offer after a finished game, when people have just had their fun. Never before a first game, and never to kids. */
export function PlusCard() {
  const owned = useOwnership();
  const kid = useAge() === 'kid';
  if (kid || owned.plus) return null;
  return (
    <Plate inner={{ padding: 12, gap: 12 }}>
      <View style={{ flexDirection: 'row', gap: 4, height: 84 }}>
        {TASTE.map((k) => (
          <View key={k} style={{ flex: 1, overflow: 'hidden' }}>
            <Stage art={optionArt(k)} />
          </View>
        ))}
      </View>
      <View style={{ gap: 4 }}>
        <Txt f="m" size={20}>
          {t('Want more to guess?')}
        </Txt>
        <Txt size={16}>{t('Every pack, and decks from your own photos, with 4cast+.')}</Txt>
      </View>
      <Button title={t('See 4cast+')} kind="ghost" onPress={() => router.push('/shop')} />
    </Plate>
  );
}
