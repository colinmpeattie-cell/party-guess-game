import Svg, { G, Path, Rect } from 'react-native-svg';
import { C } from './theme.ts';

const FOUR = 'M106 0H166V156H206V208H166V260H106V208H0V164ZM106 84L56 156H106Z';
const CEE = 'M320 98.2A72 72 0 1 0 320 201.8';

/** The 4 and the C on two game cards, `size` wide. scripts/art/icons.mjs draws the app icons to match. */
export function Logo({ size }: { size: number }) {
  return (
    <Svg width={size} height={size * 0.71} viewBox="-53 -21 425 302" accessibilityLabel="4cast">
      <G transform="rotate(9 250 150)">
        <Rect x={160} y={14} width={190} height={250} rx={26} fill={C.surface} />
        <G transform="translate(64 38) scale(0.74)">
          <Path d={CEE} fill="none" stroke={C.ink} strokeWidth={50} />
        </G>
      </G>
      <G transform="rotate(-8 90 140)">
        <Rect x={-30} y={-4} width={206} height={266} rx={34} fill={C.bg} />
        <Rect x={-22} y={4} width={190} height={250} rx={26} fill={C.ink} />
        <G transform="translate(6 42) scale(0.66)">
          <Path d={FOUR} fill={C.surface} stroke={C.surface} strokeWidth={10} strokeLinejoin="round" fillRule="evenodd" />
        </G>
      </G>
    </Svg>
  );
}
