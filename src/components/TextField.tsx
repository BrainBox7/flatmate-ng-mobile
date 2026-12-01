// src/components/TextField.tsx
// A labelled text box with an error line under it. Password fields get a Show/Hide button.

import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';

import { Colors } from '@/constants/brand';

// EXPLAIN: `extends TextInputProps` = "everything a normal TextInput accepts (value,
// onChangeText, keyboardType...) plus my two extras". So callers pass props straight through.
type Props = TextInputProps & {
  label: string;
  error?: string | null;
};

export function TextField({ label, error, secureTextEntry, style, ...rest }: Props) {
  // For password fields: true = dots, false = readable text.
  const [hidden, setHidden] = useState(true);
  const isPassword = !!secureTextEntry;

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, error ? styles.boxError : null]}>
        <TextInput
          {...rest}
          style={[styles.input, style]}
          secureTextEntry={isPassword && hidden}
          // Explicit colours: dark mode would otherwise make typed text and hints invisible.
          placeholderTextColor={Colors.muted}
          autoCapitalize={rest.autoCapitalize ?? 'none'}
        />
        {isPassword ? (
          <Pressable onPress={() => setHidden((h) => !h)} hitSlop={10}>
            <Text style={styles.toggle}>{hidden ? 'Show' : 'Hide'}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  label: { fontSize: 16, color: Colors.text },
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 56,
    borderWidth: 1,
    borderColor: Colors.softBorder,
    borderRadius: 15,
    paddingHorizontal: 18,
    backgroundColor: Colors.background,
  },
  boxError: { borderColor: Colors.error },
  input: { flex: 1, fontSize: 16, color: Colors.text, height: '100%' },
  toggle: { color: Colors.primary, fontWeight: '600' },
  error: { color: Colors.error, fontSize: 13 },
});
