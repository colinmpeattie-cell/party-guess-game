import { TextInput, type TextInputProps } from 'react-native';
import { C, F, R } from './theme.ts';

/** A text box. */
export function Field({ big, style, ...rest }: TextInputProps & { big?: boolean }) {
  return (
    <TextInput
      placeholderTextColor={C.dim}
      selectionColor={C.action}
      maxFontSizeMultiplier={1.3}
      style={[
        { backgroundColor: C.surface, color: C.ink, borderWidth: 2, borderColor: C.line, borderRadius: R.small, paddingHorizontal: 16, paddingVertical: big ? 12 : 10, fontSize: big ? 22 : 17, fontFamily: big ? F.m : F.s },
        style,
      ]}
      {...rest}
    />
  );
}
