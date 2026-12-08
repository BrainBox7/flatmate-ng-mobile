// src/components/Pill.tsx
// A small rounded label, like "Yaba" or "₦250,000 - ₦400,000" on the Figma match cards.
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/brand';

type Props = { text: string; tone?: 'plain' | 'green' | 'solid' };

export function Pill({ text, tone = 'plain' }: Props) {
  return (
    <View style={[styles.base, tone === 'green' && styles.green, tone === 'solid' && styles.solid]}>
      <Text style={[styles.text, tone === 'green' && styles.textGreen, tone === 'solid' && styles.textSolid]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3, backgroundColor: Colors.card, borderWidth: 1, borderColor: Colors.softBorder },
  green: { backgroundColor: Colors.selectedBg, borderColor: Colors.selectedBg },
  solid: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  text: { fontSize: 11, color: Colors.text, fontWeight: '500' },
  textGreen: { color: Colors.primary, fontWeight: '600' },
  textSolid: { color: Colors.onPrimary, fontWeight: '700' },
});
