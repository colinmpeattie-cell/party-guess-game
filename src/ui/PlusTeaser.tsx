import { useCallback, useState } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { t } from '../i18n/index.ts';
import { useTrialLeft } from '../backend/purchases.ts';
import { HAS_ADS } from '../config.ts';
import { optionArt } from '../game/content.ts';
import { Icon } from './Badge.tsx';
import { Enter } from './motion.tsx';
import { Stage } from './OptionCard.tsx';
import { Plate } from './Plate.tsx';
import { Tap } from './Tap.tsx';
import { Txt, widthOf } from './Txt.tsx';
import { C, GUTTER, MAX_W } from './theme.ts';

/** What 4cast+ gives, a few words each, with a picture. The full list is on its own screen. */
const PERKS = [
  { text: 'Decks from your photos', art: 'dogs/corgi' },
  { text: 'Unlock every pack', art: 'travel/kyoto' },
  { text: 'Write your own questions', art: 'powers/mind' },
  ...(HAS_ADS ? [{ text: 'No ads in your room', art: 'music/rock' }] : []),
];
const TRIAL = { text: 'Try 3 days free', art: 'cars/supercar' };
/** Long enough to read, and out of step with the big changing word above it. */
const EACH_MS = 2600;
const PICTURE = 56;
const SIZE = 20;

/** The way to 4cast+ from home. It shows one thing you get after another. */
export function PlusTeaser() {
  const { width } = useWindowDimensions();
  const trial = useTrialLeft();
  const perks = trial ? [...PERKS, TRIAL] : PERKS;
  const [i, setI] = useState(0);
  useFocusEffect(
    useCallback(() => {
      const id = setInterval(() => setI((n) => n + 1), EACH_MS);
      return () => clearInterval(id);
    }, []),
  );
  const { text, art } = perks[i % perks.length]!;
  const perk = t(text);
  const room = Math.min(width, MAX_W) - 2 * GUTTER - PICTURE - 24 - 22 - 12;
  return (
    <Tap
      onPress={() => router.push('/shop')}
      squeeze={0.98}
      accessibilityRole="button"
      accessibilityLabel={t('Get 4cast+')}
      accessibilityHint={perks.map((p) => t(p.text)).join('. ')}
    >
      <Plate inner={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 4 }}>
        <View style={{ width: PICTURE, height: PICTURE, overflow: 'hidden' }}>
          <Enter key={i} y={PICTURE} style={{ flex: 1 }}>
            <Stage art={optionArt(art)} />
          </Enter>
        </View>
        <View style={{ flex: 1, height: PICTURE, justifyContent: 'center', overflow: 'hidden' }}>
          <Txt size={15} c={C.dim}>
            {t('Get 4cast+')}
          </Txt>
          <Enter key={i} y={24}>
            {/* Block letters are drawn 1.2 times as large as the size asked for. */}
            <Txt f="m" size={Math.min(SIZE, room / (widthOf(perk) * 1.2))} lines={1}>
              {perk}
            </Txt>
          </Enter>
        </View>
        <Icon name="right" size={22} c={C.ink} />
      </Plate>
    </Tap>
  );
}
