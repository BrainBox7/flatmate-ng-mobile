
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Colors } from '@/constants/brand';
import { resetTo } from '@/lib/navigation';

const STEPS = ['Role', 'Preferences', 'Profile'];

export default function AllSetScreen() {
  const router = useRouter();

  return (
    <Screen scroll={false} footer={<Button title="Continue" onPress={() => resetTo(router, '/matches')} />}>
      <View style={styles.hero}>
        <View style={styles.steps}>
          {STEPS.map((s) => (
            <View key={s} style={styles.step}>
              <View style={styles.check}>
                <Text style={styles.checkText}>✓</Text>
              </View>
              <Text style={styles.stepLabel}>{s}</Text>
            </View>
          ))}
        </View>
        <View style={styles.big}>
          <Text style={styles.bigCheck}>✓</Text>
        </View>
        <Text style={styles.title}>You’re All Set</Text>
        <Text style={styles.body}>Your information has been saved. You are now ready to find your perfect flat mate.</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14 },
  steps: { flexDirection: 'row', gap: 22, marginBottom: 24 },
  step: { alignItems: 'center', gap: 4 },
  check: { width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  checkText: { color: Colors.onPrimary, fontSize: 14, fontWeight: '800' },
  stepLabel: { fontSize: 12, color: Colors.muted },
  big: { width: 110, height: 110, borderRadius: 55, borderWidth: 6, borderColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  bigCheck: { fontSize: 54, color: Colors.primary, fontWeight: '800' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.heading },
  body: { fontSize: 15, color: Colors.muted, textAlign: 'center', lineHeight: 22, paddingHorizontal: 16 },
});
