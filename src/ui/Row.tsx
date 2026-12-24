import type { ReactNode } from 'react';
import { View } from 'react-native';
import { Badge, Pix } from './Badge.tsx';
import { Plate } from './Plate.tsx';
import { Tap } from './Tap.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** A heading with its rows under it. */
export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Txt size={26} shadow>
        {title}
      </Txt>
      {children}
    </View>
  );
}

/** One line of a settings list: something to open, or a switch when `on` is given. */
export function Row({ title, sub, on, icon, onPress }: { title: string; sub?: string; on?: boolean; icon?: ReactNode; onPress: () => void }) {
  const isSwitch = on !== undefined;
  return (
    <Tap onPress={onPress} squeeze={0.98} accessibilityRole={isSwitch ? 'switch' : 'button'} accessibilityLabel={sub ? `${title}. ${sub}` : title} accessibilityState={isSwitch ? { checked: on } : undefined}>
      <Plate face={on === false ? C.inset : C.plate} inner={{ minHeight: 46, paddingVertical: 8, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {icon}
        <View style={{ flex: 1, gap: 2 }}>
          <Txt size={23} c={on === false ? C.dim : C.text}>
            {title}
          </Txt>
          {!!sub && (
            <Txt size={18} c={C.dim}>
              {sub}
            </Txt>
          )}
        </View>
        {isSwitch ? <Badge name={on ? 'tick' : 'cross'} face={on ? C.lime : C.dim} size={22} /> : <Pix name="right" px={2.4} c={C.gold} />}
      </Plate>
    </Tap>
  );
}
