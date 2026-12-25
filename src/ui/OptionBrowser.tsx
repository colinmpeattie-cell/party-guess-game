import { useState } from 'react';
import { ScrollView, View, useWindowDimensions } from 'react-native';
import { t } from '../i18n/index.ts';
import { getLang } from '../i18n/core.ts';
import { DECK_TEXT } from '../i18n/decks.ts';
import { DECKS, type Deck } from '../game/decks.ts';
import { KID_DECKS, MOODS, optionArt } from '../game/content.ts';
import { useAge } from '../backend/age.ts';
import { Cover } from './Cover.tsx';
import { Chip } from './Segmented.tsx';
import { GUTTER, MAX_W } from './theme.ts';

const deckName = (d: Deck) => DECK_TEXT[getLang()]?.[d.id]?.name ?? d.name;
export const deckKeys = (d: Deck): string[] => d.items.map((i) => `${d.id}/${i[0]}`);

/** The decks of one row of the category picker. Pets holds several. */
const inRow = (name: string, decks: readonly Deck[]) => {
  const names = MOODS.find((m) => m.name === name)!.categories;
  return decks.filter((d) => names.includes(d.name) || (!!d.group && names.includes(d.group)));
};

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
  const [row, setRow] = useState(MOODS[0]!.name);
  const shown = inRow(row, decks);
  const [deckId, setDeckId] = useState(shown[0]!.id);
  const deck = decks.find((d) => d.id === deckId)!;
  const openRow = (name: string) => {
    setRow(name);
    setDeckId(inRow(name, decks)[0]!.id);
  };
  const lock = locked?.(deck.id);
  const w = Math.floor((Math.min(width, MAX_W) - 2 * GUTTER - 24) / 3);
  return (
    <View style={{ gap: 16 }}>
      <Chips>
        {MOODS.filter((m) => inRow(m.name, decks).length > 0).map((m) => (
          <Chip key={m.name} label={t(m.name)} on={m.name === row} onPress={() => openRow(m.name)} />
        ))}
      </Chips>
      {/* The key puts a new row back at its start. */}
      <Chips key={row}>
        {shown.map((d) => {
          const n = count?.(d);
          return <Chip key={d.id} label={deckName(d) + (n ? ` · ${n}` : '')} on={d.id === deckId} faded={locked?.(d.id)} onPress={() => setDeckId(d.id)} />;
        })}
      </Chips>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {deckKeys(deck).map((k, i) => {
          const art = optionArt(k)!;
          const m = mark(k);
          return <Cover key={k} title={art.label} art={art} width={w} on={m === 'on'} off={m === 'off'} locked={lock} onPress={() => onTap(k)} order={i} />;
        })}
      </View>
      {footer?.(deck)}
    </View>
  );
}

function Chips({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView horizontal scrollsToTop={false} showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -12 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 12 }}>
      {children}
    </ScrollView>
  );
}
