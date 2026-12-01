import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StepHeader } from '@/components/StepHeader';
import { TextField } from '@/components/TextField';
import { Colors } from '@/constants/brand';
import { signUp } from '@/lib/api';
import { useSession } from '@/lib/session';
import { emailProblem, nameProblem, passwordProblem } from '@/lib/validation';

export default function SignUpScreen() {
  const router = useRouter();
  const session = useSession();

  // One useState per input. The text on screen always equals these variables.
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);

  // EXPLAIN: errors only appear AFTER the first tap on "Create account". Showing "Enter
  // your name" while the user is still typing their first letter feels rude.
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  // Work out every error from the current values. null = fine.
  const errors = {
    name: nameProblem(name),
    email: emailProblem(email),
    password: passwordProblem(password),
    confirm: confirm !== password ? 'The passwords do not match.' : null,
    terms: agreed ? null : 'Please accept the terms to continue.',
  };

  const hasErrors = Object.values(errors).some((e) => e !== null);

  async function onSubmit() {
    setSubmitted(true);
    setServerError(null);
    if (hasErrors) return; // stop here. The red messages show what to fix.

    setBusy(true);
    try {
      await signUp({ name, email, password });
      session.update({ name: name.trim(), email: email.trim().toLowerCase() });
      // Send the email along so the next screen can say "we sent a code to ...".
      router.push({ pathname: '/verification', params: { email: email.trim().toLowerCase() } });
    } catch (e) {
      setServerError(e instanceof Error ? e.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen footer={<Button title="Create account" onPress={onSubmit} loading={busy} />}>
      <StepHeader title="Create your account" subtitle="It takes about a minute." />

      <TextField
        label="Full name"
        value={name}
        onChangeText={setName}
        placeholder="Amaka Okafor"
        autoCapitalize="words"
        error={submitted ? errors.name : null}
      />
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        placeholder="you@example.com"
        keyboardType="email-address"
        autoComplete="email"
        error={submitted ? errors.email : null}
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        placeholder="At least 8 characters"
        secureTextEntry
        error={submitted ? errors.password : null}
      />
      <TextField
        label="Confirm password"
        value={confirm}
        onChangeText={setConfirm}
        placeholder="Type it again"
        secureTextEntry
        error={submitted ? errors.confirm : null}
      />

      <Pressable style={styles.termsRow} onPress={() => setAgreed((a) => !a)}>
        <View style={[styles.checkbox, agreed && styles.checkboxOn]}>
          {agreed ? <Text style={styles.tick}>✓</Text> : null}
        </View>
        <Text style={styles.termsText}>I agree to the Terms and Privacy Policy</Text>
      </Pressable>
      {submitted && errors.terms ? <Text style={styles.error}>{errors.terms}</Text> : null}
      {serverError ? <Text style={styles.error}>{serverError}</Text> : null}

      <Pressable onPress={() => router.replace('/login')}>
        <Text style={styles.link}>Already have an account? Log in</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  termsRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: Colors.softBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tick: { color: Colors.onPrimary, fontWeight: '800' },
  termsText: { flex: 1, color: Colors.text, fontSize: 15 },
  error: { color: Colors.error, fontSize: 14 },
  link: { color: Colors.accent, textAlign: 'center', fontSize: 15, marginTop: 4 },
});