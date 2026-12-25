import { View } from 'react-native';
import type { OptionArt } from '../../game/content.ts';
import { t } from '../../i18n/index.ts';
import { BLAST_MS } from '../../ui/Bomb.tsx';
import { Icon } from '../../ui/Badge.tsx';
import { OptionCard } from '../../ui/OptionCard.tsx';
import { Txt } from '../../ui/Txt.tsx';
import { Enter, POP } from '../../ui/motion.tsx';
import { C } from '../../ui/theme.ts';

const GAP = 4;

/** When the picture is crossed out: after a short silence, or once the bomb has gone off. */
export const goneAt = (missed: boolean) => (missed ? BLAST_MS : 500);
/** When the result follows. The bomb has already said it when time ran out. */
export const verdictAt = (missed: boolean) => goneAt(missed) + (missed ? 160 : 800);

/** The four pictures, still where they were, with the one that goes crossed out. */
export function Gone({ options, answer, picked, wrong, delay, width, height }: { options: readonly OptionArt[]; answer: number; /** This phone's own pick or guess. */ picked: number | null; wrong?: boolean; delay: number; width: number; height: number }) {
  const w = Math.floor((width - GAP) / 2);
  const h = Math.floor((height - GAP) / 2);
  return (
    <View style={{ width, flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
      {options.map((o, i) => (
        <View key={i} accessible accessibilityLabel={i === answer ? `${o.label} ✕` : o.label} style={{ width: w, height: h, overflow: 'hidden' }}>
          <OptionCard art={o} size={w} height={h} picked={i === picked} over={i === answer && <Crossed size={Math.min(w, h) * 0.8} delay={delay} />} />
          {wrong && i === picked && (
            <View style={{ position: 'absolute', left: 0, top: 0, backgroundColor: C.pop, paddingHorizontal: 8, paddingVertical: 3 }}>
              <Txt f="m" size={14} lines={1}>
                {t('You picked')}
              </Txt>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

/** Darkens a picture and slams a cross on it. */
export function Crossed({ size, delay }: { size: number; delay: number }) {
  const fill = { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 } as const;
  return (
    <>
      <Enter delay={delay} style={fill}>
        <View style={{ flex: 1, backgroundColor: `${C.ink}B3` }} />
      </Enter>
      <Enter delay={delay} scale={2.6} turn={-20} spring={POP} style={{ ...fill, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="cross" size={size} c={C.surface} weight={3.6} />
      </Enter>
    </>
  );
}
