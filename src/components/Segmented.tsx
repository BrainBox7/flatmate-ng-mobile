// src/components/Segmented.tsx
// Two or three tabs inside a screen ("My Interests" | "Interested in me").
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/brand';

type Props<T extends string> = { options: readonly T[]; value: T; onChange: (v: T) => void };

export function Segmented<T extends string>({ options, value, onChange }: Props<T>) {
  return (
    <View style={styles.row}>
      {options.map((o) => (
        <Pressable key={o} style={[styles.item, o === value && styles.active]} onPress={() => onChange(o)}>
          <Text style={[styles.text, o === value && styles.textActive]}>{o}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', backgroundColor: Colors.card, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: Colors.softBorder },
  item: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  active: { backgroundColor: Colors.primary },
  text: { fontSize: 14, fontWeight: '600', color: Colors.muted },
  textActive: { color: Colors.onPrimary },
});
