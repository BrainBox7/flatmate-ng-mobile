import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StepHeader } from '@/components/StepHeader';
import { Colors } from '@/constants/brand';
import { useSession } from '@/lib/session';
import type { Mode } from '@/types';

const MODES: { value: Mode; title: string; text: string }[] = [
  { value: 'seeker', title: 'I need a room', text: 'Find people with a room or a flat who match how you live.' },
  { value: 'haver', title: 'I have a room', text: 'Find a flatmate who fits your home, your habits and your rent.' },
];

export default function ModeScreen() {
  const router = useRouter();
  const session = useSession();

  // Start from what the user already picked (if they come back with the Back button).
  const [mode, setMode] = useState<Mode | null>(session.mode);

  function onContinue() {
    if (!mode) return;
    session.update({ mode });
    router.push('/preferences');
  }

  return (
    <Screen footer={<Button title="Continue" onPress={onContinue} disabled={!mode} />}>
      <StepHeader step={1} title="What brings you here?" subtitle="You can change this later in your profile." />

      {MODES.map((m) => {
        const selected = mode === m.value;
        return (
          <Pressable
            key={m.value}
            onPress={() => setMode(m.value)}
            style={[styles.card, selected && styles.cardSelected]}
          >
            <Text style={[styles.cardTitle, selected && styles.cardTitleSelected]}>{m.title}</Text>
            <Text style={styles.cardText}>{m.text}</Text>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderColor: Colors.softBorder,
    borderRadius: 18,
    padding: 20,
    gap: 6,
    backgroundColor: Colors.background,
  },
  cardSelected: { borderColor: Colors.primary, backgroundColor: Colors.selectedBg },
  cardTitle: { fontSize: 20, fontWeight: '700', color: Colors.heading },
  cardTitleSelected: { color: Colors.primary },
  cardText: { fontSize: 15, color: Colors.muted, lineHeight: 21 },
});