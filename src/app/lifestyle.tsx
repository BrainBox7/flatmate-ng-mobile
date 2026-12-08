import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { Screen } from '@/components/Screen';
import { StepHeader } from '@/components/StepHeader';
import { Colors } from '@/constants/brand';
import { saveLifestyle } from '@/lib/api';
import { LIFESTYLE_QUESTIONS } from '@/lib/options';
import { useSession } from '@/lib/session';

export default function LifestyleScreen() {
  const router = useRouter();
  const session = useSession();

  const [answers, setAnswers] = useState<Record<string, string>>(session.lifestyle);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Questions with no answer yet.
  const missing = LIFESTYLE_QUESTIONS.filter((q) => !answers[q.key]);

  async function onNext() {
    setSubmitted(true);
    if (missing.length > 0) return;

    setBusy(true);
    setServerError(null);
    try {
      await saveLifestyle(answers);
      session.update({ lifestyle: answers });
      if (session.onboarded && router.canGoBack()) router.back(); // editing from Profile
      else router.push('/about');
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Could not save. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen footer={<Button title="Next" onPress={onNext} loading={busy} />}>
      <StepHeader step={3} title="How do you live?" subtitle="Be honest. Good matches come from honest answers." />

      {LIFESTYLE_QUESTIONS.map((q) => (
        <ChoiceGroup
          key={q.key}
          label={q.label}
          options={[...q.options]} 
          value={answers[q.key] ?? ''}
          onChange={(value) => setAnswers((old) => ({ ...old, [q.key]: value }))}
          error={submitted && !answers[q.key] ? 'Pick one.' : null}
        />
      ))}

      {submitted && missing.length > 0 ? (
        <Text style={styles.error}>Answer all {LIFESTYLE_QUESTIONS.length} questions to continue.</Text>
      ) : null}
      {serverError ? <Text style={styles.error}>{serverError}</Text> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  error: { color: Colors.error, fontSize: 14 },
});
