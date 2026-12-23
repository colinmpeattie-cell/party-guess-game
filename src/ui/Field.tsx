import { TextInput, type TextInputProps } from 'react-native';
import { C, F } from './theme.ts';

/** A text box, sunk into the page. */
export function Field({ big, style, ...rest }: TextInputProps & { big?: boolean }) {
  return (
    <TextInput
      placeholderTextColor={C.dim}
      selectionColor={C.gold}
      style={[
        { backgroundColor: C.inset, color: C.text, borderWidth: 2, borderColor: C.ink, borderRadius: 4, paddingHorizontal: 12, paddingVertical: big ? 10 : 7, fontSize: big ? 28 : 22, fontFamily: big ? F.m : F.s },
        style,
      ]}
      {...rest}
    />
  );
}
