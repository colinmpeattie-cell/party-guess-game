import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { getLang } from '../i18n/core.ts';
import { DECK_TEXT } from '../i18n/decks.ts';
import { DECKS, type Deck } from '../game/decks.ts';
import { KID_DECKS, optionArt } from '../game/content.ts';
import { useAge } from '../backend/age.ts';
import { Cover } from './Cover.tsx';
import { Chip } from './Segmented.tsx';
import { GUTTER, MAX_W } from './theme.ts';

const deckName = (d: Deck) => DECK_TEXT[getLang()]?.[d.id]?.name ?? d.name;
export const deckKeys = (d: Deck): string[] => d.items.map((i) => `${d.id}/${i[0]}`);

/** Every picture in the game, one deck at a time. Tap a picture to switch it. */
export function OptionBrowser({
  mark,
  onTap,
  locked,
  count,
  footer,
}: {
  /** How a picture looks: picked (gold), off (faded) or plain. */
  mark: (key: string) => 'on' | 'off' | undefined;
  onTap: (key: string) => void;
  locked?: (deckId: string) => boolean;
  /** The small number next to a deck's name. */
  count?: (d: Deck) => string;
  /** Shown under the deck's pictures. */
  footer?: (d: Deck) => React.ReactNode;
}) {
  const { width } = useWindowDimensions();
  const decks = useAge() === 'kid' ? KID_DECKS : DECKS;
  const [deckId, setDeckId] = useState(decks[1]!.id);
  const deck = decks.find((d) => d.id === deckId)!;
  const lock = locked?.(deck.id);
  const w = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 20) / 3);
  return (
    <View style={{ gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -12 }} contentContainerStyle={{ gap: 6, paddingHorizontal: 12 }}>
        {decks.map((d) => {
          const n = count?.(d);
          return <Chip key={d.id} label={deckName(d) + (n ? ` · ${n}` : '')} on={d.id === deckId} faded={locked?.(d.id)} onPress={() => setDeckId(d.id)} />;
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {deckKeys(deck).map((k, i) => {
          const art = optionArt(k)!;
          const m = mark(k);
          return <Cover key={k} title={art.label} art={art} slot={i + Math.floor(i / 3)} width={w} on={m === 'on'} off={m === 'off'} locked={lock} onPress={() => onTap(k)} order={i} />;
        })}
      </View>
      {footer?.(deck)}
    </View>
  );
}
