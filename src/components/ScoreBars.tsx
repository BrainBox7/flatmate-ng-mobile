// src/components/ScoreBars.tsx
// THE PROOF: the five bars behind one match percentage. Used on the Match Details screen
// and on the Matching Demo screen. Each bar = one category score out of 100.
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/brand';
import type { ScorePart } from '@/types';

export function ScoreBars({ parts }: { parts: ScorePart[] }) {
  return (
    <View style={styles.wrap}>
      {parts.map((p) => (
        <View key={p.key} style={styles.item}>
          <View style={styles.top}>
            <Text style={styles.label}>
              {p.label} <Text style={styles.weight}>(counts {p.weight}%)</Text>
            </Text>
            <Text style={styles.value}>{p.score}</Text>
          </View>
          <View style={styles.track}>
            {/* EXPLAIN: the green bar's width is a percentage string, e.g. '83%'. */}
            <View style={[styles.fill, { width: `${p.score}%`, backgroundColor: p.score >= 70 ? Colors.primary : p.score >= 40 ? '#C98A1B' : Colors.error }]} />
          </View>
          <Text style={styles.note}>{p.note}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  item: { gap: 4 },
  top: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { fontSize: 14, fontWeight: '600', color: Colors.heading },
  weight: { fontWeight: '400', color: Colors.muted, fontSize: 12 },
  value: { fontSize: 14, fontWeight: '700', color: Colors.heading },
  track: { height: 8, borderRadius: 4, backgroundColor: Colors.softBorder, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
  note: { fontSize: 12, color: Colors.muted },
});
