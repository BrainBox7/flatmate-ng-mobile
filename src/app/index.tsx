import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Colors } from '@/constants/brand';

export default function WelcomeScreen() {
  const router = useRouter();

  return (
    <Screen
      scroll={false}
      footer={
        <>
          <Button title="Get started" onPress={() => router.push('/signup')} />
          <Button title="I already have an account" variant="outline" onPress={() => router.push('/login')} />
        </>
      }
    >
      <View style={styles.hero}>
        <View style={styles.logo}>
          <Text style={styles.logoLetter}>F</Text>
        </View>
        <Text style={styles.brand}>FlatMate NG</Text>
        <Text style={styles.tagline}>Find a flatmate you will actually get along with.</Text>
        <Text style={styles.sub}>
          Tell us how you live. We match you with people whose habits, budget and area fit yours.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  logo: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: { color: Colors.onPrimary, fontSize: 44, fontWeight: '800' },
  brand: { fontSize: 30, fontWeight: '800', color: Colors.heading, marginTop: 8 },
  tagline: { fontSize: 18, fontWeight: '600', color: Colors.heading, textAlign: 'center' },
  sub: { fontSize: 15, color: Colors.muted, textAlign: 'center', lineHeight: 22, paddingHorizontal: 12 },
});
