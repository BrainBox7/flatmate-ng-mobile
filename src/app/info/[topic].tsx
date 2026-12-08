import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { Colors } from '@/constants/brand';

const TOPICS: Record<string, { title: string; lines: string[] }> = {
  security: {
    title: 'Account Security',
    lines: ['Change password, two-step login and logged-in devices will live here.', 'TODO(you): not built. Ask the PM whether it is in the first release.'],
  },
  theme: {
    title: 'Theme',
    lines: ['Only the light theme exists today.', 'TODO(you): a dark theme means every colour in constants/brand.ts needs a dark twin. Plan it before building.'],
  },
  about: {
    title: 'About Us',
    lines: ['FlatMate NG helps people in Nigerian cities find flatmates who fit their budget, area and way of living.', 'Built by TechCrush Cohort 9, Group 11.'],
  },
  help: {
    title: 'Help',
    lines: ['Need a hand? Email support@flatmate.ng.', 'TODO(you): this email is a placeholder. Use the real support contact.'],
  },
  faqs: {
    title: 'FAQs',
    lines: [
      'How is my match percentage worked out? Budget, area, home habits, social habits and daily routine each get a score. Open any profile to see the breakdown.',
      'What does Verified mean? We checked the person’s identity.',
      'What happens when we both show interest? It becomes a mutual match.',
    ],
  },
};

export default function InfoScreen() {
  const router = useRouter();
  const { topic } = useLocalSearchParams<{ topic: string }>();
  const page = TOPICS[topic] ?? { title: 'Not found', lines: ['This page does not exist.'] };

  return (
    <Screen>
      <View style={styles.bar}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>{page.title}</Text>
        <View style={styles.space} />
      </View>
      {page.lines.map((line) => (
        <Text key={line} style={styles.body}>
          {line}
        </Text>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { fontSize: 34, color: Colors.heading, lineHeight: 36 },
  title: { fontSize: 18, fontWeight: '700', color: Colors.heading },
  space: { width: 20 },
  body: { fontSize: 15, color: Colors.text, lineHeight: 22 },
});
