import { useEffect } from 'react';
import { View } from 'react-native';
import { t } from '../i18n/index.ts';
import { Tap } from './Tap.tsx';
import { Txt } from './Txt.tsx';
import { Enter } from './motion.tsx';
import { C } from './theme.ts';

const STAYS_MS = 6000;

/** Says what was just removed and offers it back for a few seconds. Give it a `key` per removal. */
export function UndoBar({ text, onUndo, onGone }: { text: string; onUndo: () => void; onGone: () => void }) {
  useEffect(() => {
    const id = setTimeout(onGone, STAYS_MS);
    return () => clearTimeout(id);
    // The clock starts once, when it appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <Enter y={40}>
      <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: C.surface, paddingLeft: 16 }}>
        <View style={{ flex: 1 }}>
          <Txt>{text}</Txt>
        </View>
        <Tap onPress={onUndo} accessibilityRole="button" style={{ minHeight: 48, paddingHorizontal: 16, justifyContent: 'center' }}>
          <Txt f="m" size={18}>
            {t('Undo')}
          </Txt>
        </Tap>
      </View>
    </Enter>
  );
}
