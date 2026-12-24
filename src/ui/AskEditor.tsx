import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { t } from '../i18n/index.ts';
import { MAX_ASKS, MAX_ASK_LENGTH, askGuess, cleanAsks } from '../game/content.ts';
import { Badge } from './Badge.tsx';
import { Button } from './Button.tsx';
import { Field } from './Field.tsx';
import { Plate } from './Plate.tsx';
import { Rules, useOwnContent } from './Rules.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** The questions a player writes for their own deck or pack. `locked` offers the shop instead. */
export function AskEditor({ asks, onChange, locked }: { asks: string[]; onChange: (next: string[]) => void; locked?: boolean }) {
  const [access, agree] = useOwnContent(!locked);
  const title = (
    <Txt size={25} shadow>
      {t('Your questions')}
    </Txt>
  );
  if (locked) {
    return (
      <Plate cut={['tl', 'br']} inner={{ padding: 12, gap: 8 }}>
        {title}
        <Txt c={C.dim}>{t('Write your own questions for this pack. Without them it uses ours.')}</Txt>
        <Button title={t('See Custom Questions')} kind="amber" small onPress={() => router.push('/shop')} />
      </Plate>
    );
  }
  return (
    <View style={{ gap: 10 }}>
      {title}
      <Txt c={C.dim}>{t('Ask it the way you would ask a friend. Yours come up first, and ours fill any gaps.')}</Txt>
      {asks.map((ask, i) => {
        const clean = cleanAsks([ask])[0];
        return (
          <View key={i} style={{ gap: 4 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Field
                value={ask}
                onChangeText={(v) => onChange(asks.map((a, j) => (j === i ? v : a)))}
                placeholder={t('Who would survive a zombie attack?')}
                maxLength={MAX_ASK_LENGTH}
                multiline
                submitBehavior="blurAndSubmit"
                style={{ flex: 1 }}
              />
              <Pressable onPress={() => onChange(asks.filter((_, j) => j !== i))} hitSlop={8} accessibilityRole="button" accessibilityLabel={t('Remove question')}>
                <Badge name="cross" face={C.pink} size={30} />
              </Pressable>
            </View>
            {!!clean && (
              <Txt size={18} c={C.dim}>
                {t('Guessers see: {q}', { q: askGuess(clean).replace('{name}', 'Alex') })}
              </Txt>
            )}
          </View>
        );
      })}
      <Rules access={access} onAgree={agree} />
      {access === 'ok' && asks.length < MAX_ASKS && <Button title={t('Add a question')} kind="secondary" small onPress={() => onChange([...asks, ''])} />}
    </View>
  );
}
