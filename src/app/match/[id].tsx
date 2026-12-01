// src/app/match/[id].tsx  ->  URL "/match/amaka-1", "/match/tunde-2" ...
// The file is called [id], so the part of the URL after /match/ is handed to us as "id".
// It sits OUTSIDE the (tabs) folder on purpose: it opens on top of the tabs and hides the
// tab bar, like a full-page view.

import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StepHeader } from '@/components/StepHeader';
import { Colors } from '@/constants/brand';
import { getInterestStatus, getMatch, showInterest } from '@/lib/api';
import { LIFESTYLE_QUESTIONS } from '@/lib/options';
import { naira } from '@/lib/validation';
import type { InterestStatus, Match } from '@/types';

export default function MatchDetailScreen() {
  const router = useRouter();

  // EXPLAIN: useLocalSearchParams reads the [id] part of the URL.
  // For /match/amaka-1 it gives { id: 'amaka-1' }.
  const { id } = useLocalSearchParams<{ id: string }>();

  const [match, setMatch] = useState<Match | null>(null);
  const [status, setStatus] = useState<InterestStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // Promise.all runs both requests at the same time instead of one after the other.
      const [found, existing] = await Promise.all([getMatch(id), getInterestStatus(id)]);
      setMatch(found);
      setStatus(existing);
    } catch (e) {
      console.log('getMatch failed:', e);
      setError('Could not load this person.');
    } finally {
      setLoading(false);
    }
    // EXPLAIN: [id] means "if id changes, make a new load()". Forget it and the screen
    // can keep showing the previous person.
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function onShowInterest() {
    if (!match) return;
    setSending(true); // disables the button, so a double tap cannot send twice
    try {
      const result = await showInterest(match.id);
      setStatus(result);
      Alert.alert(
        result === 'mutual' ? "It's a match!" : 'Interest sent',
        result === 'mutual'
          ? `${match.name} is interested in you too.`
          : `${match.name} will see that you are interested.`,
      );
    } catch (e) {
      console.log('showInterest failed:', e);
      Alert.alert('Could not send', 'Please try again.');
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (error || !match) {
    return (
      <Screen footer={<Button title="Try again" onPress={load} />}>
        <StepHeader title="Something went wrong" subtitle={error ?? 'This person was not found.'} />
        <Button title="Back to matches" variant="outline" onPress={() => router.back()} />
      </Screen>
    );
  }

  const interestLabel =
    status === 'mutual' ? "It's a match!" : status === 'waiting' ? 'Interest sent' : 'Show interest';

  return (
    <Screen
      footer={
        <Button
          title={interestLabel}
          onPress={onShowInterest}
          loading={sending}
          // Once interest is sent there is nothing more to press.
          disabled={status !== null}
        />
      }
    >
      <StepHeader title="" />

      <View style={styles.photoBox}>
        {match.photoUrl ? (
          <Image source={{ uri: match.photoUrl }} style={styles.photo} contentFit="cover" />
        ) : (
          <Text style={styles.initial}>{match.name.charAt(0)}</Text>
        )}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{match.score}% Match</Text>
        </View>
      </View>

      <Text style={styles.name}>
        {match.name}, {match.age}
      </Text>
      <Text style={styles.muted}>
        {match.area} · {naira(match.budgetMin)} to {naira(match.budgetMax)} per month
      </Text>
      {match.verified ? <Text style={styles.verified}>Verified</Text> : null}

      {match.bio ? (
        <>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.body}>{match.bio}</Text>
        </>
      ) : null}

      <Text style={styles.sectionTitle}>Why you match</Text>
      {match.reasons.length > 0 ? (
        match.reasons.map((reason) => (
          <Text key={reason} style={styles.body}>
            • {reason}
          </Text>
        ))
      ) : (
        <Text style={styles.muted}>Finish your preferences to see what you have in common.</Text>
      )}

      <Text style={styles.sectionTitle}>Lifestyle</Text>
      <View style={styles.tags}>
        {LIFESTYLE_QUESTIONS.map((q) =>
          match.lifestyle[q.key] ? (
            <View key={q.key} style={styles.tag}>
              <Text style={styles.tagText}>{match.lifestyle[q.key]}</Text>
            </View>
          ) : null,
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  photoBox: {
    height: 300,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: Colors.softBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: { width: '100%', height: '100%' },
  initial: { fontSize: 96, fontWeight: '700', color: Colors.muted },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeText: { color: Colors.onPrimary, fontSize: 14, fontWeight: '700' },
  name: { fontSize: 26, fontWeight: '800', color: Colors.heading },
  muted: { color: Colors.muted, fontSize: 14 },
  verified: { color: Colors.verified, fontSize: 14, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.heading, marginTop: 8 },
  body: { fontSize: 15, color: Colors.text, lineHeight: 22 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    backgroundColor: Colors.selectedBg,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  tagText: { color: Colors.primary, fontSize: 14, fontWeight: '500' },
});
