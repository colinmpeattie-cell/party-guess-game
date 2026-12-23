import { View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { Txt, fitSize } from './Txt.tsx';
import { C, MAX_W } from './theme.ts';

const CORNER = require('../../assets/ui/corner.png');

/** The question in its gold-cornered frame. `name` is picked out in pink. */
export function Question({ text, name }: { text: string; name?: string }) {
  const width = Math.min(useWindowDimensions().width, MAX_W) - 12;
  const size = fitSize(text, width - 40, 2, 30);
  const at = name ? text.indexOf(name) : -1;
  const line = { borderWidth: 2, borderColor: C.bronze, borderRadius: 3, backgroundColor: C.inset } as const;
  return (
    <View style={{ ...line, minHeight: 72, paddingHorizontal: 18, paddingVertical: 7, justifyContent: 'center' }}>
      <View style={{ position: 'absolute', top: 3, left: 3, right: 3, bottom: 3, borderWidth: 1.5, borderColor: '#0B434B' }} />
      {[0, 1, 2, 3].map((i) => (
        <Image
          key={i}
          source={CORNER}
          style={{ position: 'absolute', width: 15, height: 15, [i < 2 ? 'top' : 'bottom']: -2, [i % 2 ? 'right' : 'left']: -2, transform: [{ scaleX: i % 2 ? -1 : 1 }, { scaleY: i < 2 ? 1 : -1 }] }}
        />
      ))}
      <Txt f="m" size={size} center>
        {at < 0 ? (
          text
        ) : (
          <>
            {text.slice(0, at)}
            <Txt f="m" size={size} c={C.pinkText}>
              {name}
            </Txt>
            {text.slice(at + name!.length)}
          </>
        )}
      </Txt>
    </View>
  );
}
