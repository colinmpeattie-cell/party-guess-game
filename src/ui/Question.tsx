import { useWindowDimensions } from 'react-native';
import { Txt, fitSize } from './Txt.tsx';
import { C, MAX_W } from './theme.ts';

/** The question. `name` is picked out in blue. */
export function Question({ text, name }: { text: string; name?: string }) {
  const { width, height } = useWindowDimensions();
  const size = fitSize(text, Math.min(width, MAX_W) - 40, 2, height < 700 ? 23 : 28, 19);
  const at = name ? text.indexOf(name) : -1;
  return (
    <Txt f="m" size={size} center style={{ paddingHorizontal: 8 }}>
      {at < 0 ? (
        text
      ) : (
        <>
          {text.slice(0, at)}
          <Txt f="m" size={size} c={C.action}>
            {name}
          </Txt>
          {text.slice(at + name!.length)}
        </>
      )}
    </Txt>
  );
}
