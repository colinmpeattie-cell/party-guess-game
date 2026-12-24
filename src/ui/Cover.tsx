import { Text, View } from 'react-native';
import { deckLabel, optionArt, type OptionArt } from '../game/content.ts';
import type { Deck } from '../game/decks.ts';
import { Badge } from './Badge.tsx';
import { Stage, labelSize } from './OptionCard.tsx';
import { C, F } from './theme.ts';
import { Enter, POP } from './motion.tsx';
import { Tap } from './Tap.tsx';

/** The picture that stands for each category. Colors shows four swatches instead. */
const COVERS: Record<string, string> = {
  Pets: 'dogs/golden',
  Dogs: 'dogs/corgi',
  Cats: 'cats/tabby',
  Flowers: 'flowers/sunflower',
  Sports: 'sports/basketball',
  'Fast food orders': 'fastfood/burger',
  Breakfast: 'breakfast/pancakes',
  Desserts: 'desserts/donut',
  Drinks: 'drinks/lemonade',
  'Pizza toppings': 'pizza/pepperoni',
  'Coffee order': 'coffee/latte',
  'Date night': 'datenight/amusement',
  'Dream car': 'cars/supercar',
  'Travel destination': 'travel/kyoto',
  'Movie genre': 'movies/documentary',
  'Music genre': 'music/rock',
  Superpower: 'powers/fire',
  Shoes: 'shoes/hightop',
  'Sunday morning': 'sunday/beach',
  Holidays: 'holidays/christmas',
  'Dream house style': 'houses/aframe',
};
const SWATCHES = ['colors/sky', 'colors/hotpink', 'colors/yellow', 'colors/lime'];

export const coverArt = (category: string): OptionArt | undefined => optionArt(COVERS[category] ?? '');

/** A category or answer to choose: its picture on a bright rounded card, with the name below. */
export function Cover({
  title,
  art,
  slot,
  width,
  on,
  locked,
  off,
  onPress,
  onLongPress,
  order,
}: {
  title: string;
  /** Leave out for the four color swatches. */
  art?: OptionArt;
  slot: number;
  width: number;
  /** Picked: a blue ring and a check. */
  on?: boolean;
  locked?: boolean;
  /** Switched off: faded. */
  off?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  /** Its place in a group that deals in one after the other. Leave out to just be there. */
  order?: number;
}) {
  // A long name goes on two lines instead of shrinking until it can't be read.
  const max = Math.min(17, Math.max(13, width * 0.15));
  const one = labelSize(title, width - 4, max);
  const longest = Math.max(...title.split(' ').map((w) => w.length));
  const two = one < max * 0.86 && title.includes(' ');
  const size = two ? Math.min(max * 0.92, (width - 4) / (longest * 0.58)) : one;
  const radius = Math.min(20, width * 0.18);
  const card = (
    <Tap
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected: !!on }}
      style={{ width, opacity: off ? 0.4 : 1, gap: 4 }}
    >
      <View style={{ width, height: width, borderRadius: radius, borderCurve: 'continuous', overflow: 'hidden' }}>
        {art ? (
          <Stage art={art} slot={slot} />
        ) : (
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
            {SWATCHES.map((k) => {
              const s = optionArt(k);
              return <View key={k} style={{ width: '50%', height: '50%', backgroundColor: s?.kind === 'swatch' ? s.color : C.ink }} />;
            })}
          </View>
        )}
        {on && <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 4, borderColor: C.action, borderRadius: radius, borderCurve: 'continuous' }} />}
      </View>
      {locked && (
        <View style={{ position: 'absolute', top: 6, left: 6 }}>
          <Badge name="lock" face={C.ink} size={28} />
        </View>
      )}
      {on && (
        <Enter scale={0.2} spring={POP} style={{ position: 'absolute', top: 6, right: 6 }}>
          <Badge name="tick" face={C.action} size={28} />
        </Enter>
      )}
      <View style={{ minHeight: 34 }}>
        <Text style={{ color: C.ink, fontFamily: F.m, textAlign: 'center', fontSize: size, lineHeight: size * 1.18 }} numberOfLines={two ? 2 : 1} maxFontSizeMultiplier={1.15}>
          {title}
        </Text>
      </View>
    </Tap>
  );
  if (order === undefined) return card;
  return (
    <Enter delay={Math.min(order, 14) * 30} y={44} scale={0.75}>
      {card}
    </Enter>
  );
}

/** A category's cover, by its English name. */
export function CategoryCover({ name, ...rest }: Omit<Parameters<typeof Cover>[0], 'title' | 'art'> & { name: string }) {
  return <Cover title={deckLabel(name)} art={coverArt(name)} {...rest} />;
}

/** The cover of a player's own pack or photo deck: its first picture. */
export function PackCover({ deck, ...rest }: Omit<Parameters<typeof Cover>[0], 'title' | 'art'> & { deck: Deck }) {
  const first = deck.items[0];
  const art: OptionArt | undefined = first && (deck.look === 'mix' ? optionArt(first[0]) : { kind: 'image', key: '', label: first[1], uri: first[2] });
  return <Cover title={deck.name} art={art} {...rest} />;
}
