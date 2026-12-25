import { t } from '../i18n/index.ts';
import { Alert, View } from 'react-native';
import { useAge } from '../backend/age.ts';
import { ownsPack, useOwnership } from '../backend/purchases.ts';
import { STEPS, claimPack, stepsDone, useRewards } from '../backend/rewards.ts';
import { feel } from '../fx/feedback.ts';
import { PACKS } from '../game/decks.ts';
import { Button } from './Button.tsx';
import { Plate } from './Plate.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** How close this player is to a free pack, and the choice once they get there. */
export function RewardCard() {
  const { games, pack } = useRewards();
  const owned = useOwnership();
  const kid = useAge() === 'kid';
  const packs = PACKS.filter((p) => !ownsPack(owned, p.id));
  if (kid || pack || !packs.length) return null;
  const done = stepsDone(games);
  const left = STEPS - done;
  const claim = (id: string, name: string) =>
    Alert.alert(t('Take {name}?', { name }), t('It’s yours to keep. You can pick one free pack.'), [
      { text: t('Cancel'), style: 'cancel' },
      { text: t('Take it'), onPress: () => claimPack(id).then(() => feel('unlock')) },
    ]);
  return (
    <Plate inner={{ padding: 16, gap: 12 }}>
      <Txt f="m" size={20}>
        {left > 1 ? t('{n} more games for a free pack', { n: left }) : left === 1 ? t('One more game for a free pack') : t('Pick your free pack')}
      </Txt>
      <View style={{ flexDirection: 'row', gap: 4 }} accessible accessibilityLabel={`${done}/${STEPS}`}>
        {Array.from({ length: STEPS }, (_, i) => (
          <View key={i} style={{ flex: 1, height: 18, backgroundColor: i < done ? C.ink : C.line }} />
        ))}
      </View>
      {left > 1 && <Txt size={16}>{t('Playing with someone new counts twice.')}</Txt>}
      {!left && (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {packs.map((p) => (
            <Button key={p.id} title={t(p.name)} small style={{ flex: 1 }} onPress={() => claim(p.id, t(p.name))} />
          ))}
        </View>
      )}
    </Plate>
  );
}
