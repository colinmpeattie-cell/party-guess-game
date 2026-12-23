import { Pressable, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { deckLabel, optionArt, type OptionArt } from '../game/content.ts';
import type { Deck } from '../game/decks.ts';
import { Stage, labelSize } from './OptionCard.tsx';
import { C, CARDS, CREAM, F, INK } from './theme.ts';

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

/** A small instant photo: a picture on a bright stage with the name on the white strip. */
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
}: {
  title: string;
  /** Leave out for the four color swatches. */
  art?: OptionArt;
  slot: number;
  width: number;
  /** Picked: gold frame and a check. */
  on?: boolean;
  locked?: boolean;
  /** Switched off: faded. */
  off?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
}) {
  const edge = Math.round(width * 0.05);
  const inner = width - edge * 2;
  // A long name goes on two lines instead of shrinking until it can't be read.
  const one = labelSize(title, inner, width * 0.17);
  const longest = Math.max(...title.split(' ').map((w) => w.length));
  const two = one < width * 0.145 && title.includes(' ');
  const size = Math.round(two ? Math.min(width * 0.145, inner / (longest * 0.46)) : one);
  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={!onPress}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ selected: !!on }}
      style={{ width, backgroundColor: on ? C.gold : CREAM, borderRadius: 4, padding: edge, borderBottomWidth: 3, borderBottomColor: on ? '#B06A10' : '#C9B994', opacity: off ? 0.35 : 1 }}
    >
      <View style={{ width: inner, height: inner, overflow: 'hidden', backgroundColor: INK }}>
        {art ? (
          <StageBox art={art} slot={slot} />
        ) : (
          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap' }}>
            {SWATCHES.map((k) => {
              const s = optionArt(k);
              return <View key={k} style={{ width: '50%', height: '50%', backgroundColor: s?.kind === 'swatch' ? s.color : INK }} />;
            })}
          </View>
        )}
        {locked && (
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(3,27,33,0.55)', alignItems: 'center', justifyContent: 'center' }}>
            <Ionicons name="lock-closed" size={inner * 0.3} color={CREAM} />
          </View>
        )}
        {on && (
          <View style={{ position: 'absolute', top: 4, right: 4, backgroundColor: C.gold, borderWidth: 2, borderColor: INK, padding: 1 }}>
            <Ionicons name="checkmark" size={16} color={INK} />
          </View>
        )}
      </View>
      <View style={{ height: Math.max(20, Math.round(width * 0.3)), justifyContent: 'center' }}>
        <Text style={{ color: INK, fontFamily: F.pixel, textAlign: 'center', fontSize: size, lineHeight: size }} numberOfLines={two ? 2 : 1}>
          {title}
        </Text>
      </View>
    </Pressable>
  );
}

function StageBox({ art, slot }: { art: OptionArt; slot: number }) {
  return (
    <View style={{ flex: 1, backgroundColor: CARDS[slot % 4]!.bg }}>
      <Stage art={art} slot={slot} />
    </View>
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
