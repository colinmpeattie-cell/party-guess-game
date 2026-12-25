import { View } from 'react-native';
import { router } from 'expo-router';
import { t } from '../i18n/index.ts';
import { MAX_ASKS, MAX_ASK_LENGTH, askGuess, cleanAsks } from '../game/content.ts';
import { Icon } from './Badge.tsx';
import { Button } from './Button.tsx';
import { Field } from './Field.tsx';
import { Plate } from './Plate.tsx';
import { Rules, useOwnContent } from './Rules.tsx';
import { Tap } from './Tap.tsx';
import { Txt } from './Txt.tsx';
import { C } from './theme.ts';

/** The questions a player writes for their own deck or pack. `locked` offers the shop instead. */
export function AskEditor({ asks, onChange, locked }: { asks: string[]; onChange: (next: string[]) => void; locked?: boolean }) {
  const [access, agree] = useOwnContent(!locked);
  const title = (
    <Txt f="m" size={20}>
      {t('Your questions')}
    </Txt>
  );
  if (locked) {
    return (
      <Plate inner={{ padding: 16, gap: 12 }}>
        {title}
        <Txt c={C.dim}>{t('Write your own questions for this pack. Without them it uses ours.')}</Txt>
        <Button title={t('See Custom Questions')} small onPress={() => router.push('/shop')} />
      </Plate>
    );
  }
  return (
    <View style={{ gap: 12 }}>
      <View style={{ gap: 4 }}>
        {title}
        <Txt c={C.dim}>{t('Ask it the way you would ask a friend. Yours come up first, and ours fill any gaps.')}</Txt>
      </View>
      {asks.map((ask, i) => {
        const clean = cleanAsks([ask])[0];
        return (
          <View key={i} style={{ borderWidth: 3, borderColor: C.ink, backgroundColor: C.surface }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', paddingRight: 4 }}>
              <Field
                value={ask}
                onChangeText={(v) => onChange(asks.map((a, j) => (j === i ? v : a)))}
                placeholder={t('Who would survive a zombie attack?')}
                maxLength={MAX_ASK_LENGTH}
                multiline
                submitBehavior="blurAndSubmit"
                accessibilityLabel={t('Your question')}
                style={{ flex: 1, minHeight: 56, borderWidth: 0, paddingHorizontal: 12, paddingVertical: 16 }}
              />
              <Tap
                onPress={() => onChange(asks.filter((_, j) => j !== i))}
                accessibilityRole="button"
                accessibilityLabel={t('Remove question')}
                style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
              >
                <Icon name="cross" size={24} />
              </Tap>
            </View>
            {!!clean && (
              <View style={{ backgroundColor: C.ink, paddingHorizontal: 12, paddingVertical: 12 }}>
                <Txt size={15} c={C.surface}>
                  {t('Guessers see: {q}', { q: askGuess(clean).replace('{name}', 'Alex') })}
                </Txt>
              </View>
            )}
          </View>
        );
      })}
      <Rules access={access} onAgree={agree} />
      {access === 'ok' && asks.length < MAX_ASKS && <Button title={t('Add a question')} kind="secondary" small onPress={() => onChange([...asks, ''])} />}
    </View>
  );
}
