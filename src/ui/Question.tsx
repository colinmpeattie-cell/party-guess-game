import { useWindowDimensions } from 'react-native';
import { Txt, fitSize } from './Txt.tsx';
import { GUTTER, MAX_W } from './theme.ts';

/** The question, as big as two lines allow. */
export function Question({ text }: { text: string }) {
  const { width, height } = useWindowDimensions();
  return (
    <Txt f="l" size={fitSize(text, Math.min(width, MAX_W) - 2 * GUTTER, 2, height < 700 ? 38 : 54, 24)} style={{ paddingHorizontal: GUTTER }}>
      {text}
    </Txt>
  );
}
