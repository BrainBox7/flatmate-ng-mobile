// src/components/StepHeader.tsx
// Top of each setup screen: a Back link, "Step 2 of 5", a progress bar, title and subtitle.
// The setup flow is: Mode (1) > Preferences (2) > Lifestyle (3) > Photos & bio (4).

import { useCanGoBack, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/brand';

type Props = {
  title: string;
  subtitle?: string;
  step?: number; // which step this is, 1-based. Leave out for screens that are not a step.
  total?: number;
  showBack?: boolean;
};

export function StepHeader({ title, subtitle, step, total = 4, showBack = true }: Props) {
  const router = useRouter();
  // EXPLAIN: router.canGoBack() read during drawing can be out of date. The hook version
  // re-draws the screen when the answer changes.
  const canGoBack = useCanGoBack();

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        {showBack && canGoBack ? (
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <Text style={styles.back}>{'< Back'}</Text>
          </Pressable>
        ) : (
          <View />
        )}
        {step ? (
          <Text style={styles.stepText}>
            Step {step} of {total}
          </Text>
        ) : null}
      </View>

      {step ? (
        <View style={styles.track}>
          {/* EXPLAIN: a percentage width. step 2 of 4 = 50% filled. */}
          <View style={[styles.fill, { width: `${(step / total) * 100}%` }]} />
        </View>
      ) : null}

      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 24 },
  back: { color: Colors.primary, fontSize: 16, fontWeight: '600' },
  stepText: { color: Colors.muted, fontSize: 13 },
  track: { height: 6, borderRadius: 3, backgroundColor: Colors.softBorder, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: Colors.primary, borderRadius: 3 },
  title: { fontSize: 26, fontWeight: '700', color: Colors.heading, marginTop: 4 },
  subtitle: { fontSize: 16, color: Colors.muted, lineHeight: 22 },
});
