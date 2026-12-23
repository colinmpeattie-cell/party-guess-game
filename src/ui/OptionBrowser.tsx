import { useState } from 'react';
import { Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { getLang } from '../i18n/core.ts';
import { DECK_TEXT } from '../i18n/decks.ts';
import { DECKS, type Deck } from '../game/decks.ts';
import { optionArt } from '../game/content.ts';
import { Cover } from './Cover.tsx';
import { C, F } from './theme.ts';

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
  const [deckId, setDeckId] = useState(DECKS[1]!.id);
  const deck = DECKS.find((d) => d.id === deckId)!;
  const lock = locked?.(deck.id);
  const w = Math.floor((Math.min(width, 520) - 40 - 20) / 3);
  return (
    <View style={{ gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>
        {DECKS.map((d) => {
          const on = d.id === deckId;
          const n = count?.(d);
          return (
            <Pressable
              key={d.id}
              onPress={() => setDeckId(d.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 999, backgroundColor: on ? C.accent2 : C.card, opacity: locked?.(d.id) ? 0.55 : 1 }}
            >
              <Text style={{ color: on ? C.bg : C.dim, fontFamily: F.heavy }}>
                {deckName(d)}
                {n ? ` · ${n}` : ''}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {deckKeys(deck).map((k, i) => {
          const art = optionArt(k)!;
          const m = mark(k);
          return <Cover key={k} title={art.label} art={art} slot={i + Math.floor(i / 3)} width={w} on={m === 'on'} off={m === 'off'} locked={lock} onPress={() => onTap(k)} />;
        })}
      </View>
      {footer?.(deck)}
    </View>
  );
}
