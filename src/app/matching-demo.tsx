// src/app/matching-demo.tsx  ->  URL "/matching-demo"   (for the PM: the proof screen)
// One page that shows the matching engine working: the logged-in user's profile at the top,
// then every dummy person ranked, with the five category scores and the reason.
// Log in as demo@flatmate.ng / password123 (Tunde Adebanjo) for the intended demo.

import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { ScoreBars } from '@/components/ScoreBars';
import { Colors } from '@/constants/brand';
import { getMatches } from '@/lib/api';
import { useSession } from '@/lib/session';
import { naira } from '@/lib/validation';
import type { Match } from '@/types';

// Why each dummy person exists: what the PM should notice. Keyed by id.
const STORY: Record<string, string> = {
  'amaka-1': 'Almost a twin: same area, overlapping budget, nearly identical habits. Top of the list.',
  'chidi-2': 'Right area and budget, a few small habit differences. Still strong.',
  'ngozi-3': 'Great habits, but Surulere is only next to Yaba, so the area score is half.',
  'zainab-8': 'Habits are almost perfect, but she is one year under the age range: -8 points.',
  'bola-6': 'THE TRAP: same area, same budget. A simple app would rank him top. But he smokes, so the engine caps him at 60.',
  'ife-5': 'Middle of the table: a different area and a much more social lifestyle.',
  'seyi-4': 'Habits fit well, but his budget does not overlap and Lekki is far from Yaba.',
  'kemi-7': 'The low end: far away, too expensive, and outside the age range.',
};

export default function MatchingDemoScreen() {
  const router = useRouter();
  const session = useSession();
  const [people, setPeople] = useState<Match[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getMatches()
      .then(setPeople)
      .catch((e) => {
        console.log('demo getMatches failed:', e);
        setError('Could not load the demo.');
      });
  }, []);

  const prefs = session.preferences;

  return (
    <Screen>
      <View style={styles.bar}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.barTitle}>Matching demo</Text>
        <View style={styles.space} />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>The user being matched: {session.name || 'not logged in'}</Text>
        {prefs ? (
          <Text style={styles.body}>
            Wants {prefs.area}, {naira(prefs.budgetMin)} to {naira(prefs.budgetMax)}, age {prefs.ageRange}. Answers:{' '}
            {Object.values(session.lifestyle).join(', ')}.
          </Text>
        ) : (
          <Text style={styles.body}>Log in as demo@flatmate.ng to see the intended demo.</Text>
        )}
      </View>

      <Text style={styles.how}>
        Score = Budget 25% + Area 20% + Home habits 25% + Social 20% + Routine 10%. Then deal-breakers (age range, gender,
        smoking) pull it down. Tap a person to see the numbers.
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {people.length === 0 && !error ? <ActivityIndicator color={Colors.primary} /> : null}

      {people.map((m, i) => (
        <View key={m.id} style={styles.card}>
          <Pressable style={styles.head} onPress={() => setOpen(open === m.id ? null : m.id)}>
            <Text style={styles.rank}>{i + 1}</Text>
            <View style={styles.flex}>
              <Text style={styles.cardTitle}>
                {m.name}, {m.age}
              </Text>
              <Text style={styles.muted}>{m.area}</Text>
            </View>
            <Text style={styles.percent}>{m.score}%</Text>
          </Pressable>
          <Text style={styles.story}>{STORY[m.id]}</Text>
          {m.warnings.map((w) => (
            <Text key={w} style={styles.warning}>
              ⚠ {w}
            </Text>
          ))}
          {open === m.id ? <ScoreBars parts={m.parts} /> : null}
          <Pressable onPress={() => router.push({ pathname: '/match/[id]', params: { id: m.id } })}>
            <Text style={styles.link}>Open full profile</Text>
          </Pressable>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { fontSize: 34, color: Colors.heading, lineHeight: 36 },
  barTitle: { fontSize: 18, fontWeight: '700', color: Colors.heading },
  space: { width: 20 },
  card: { backgroundColor: Colors.card, borderRadius: 16, padding: 14, gap: 8, borderWidth: 1, borderColor: Colors.softBorder },
  cardTitle: { fontSize: 16, fontWeight: '700', color: Colors.heading },
  body: { fontSize: 14, color: Colors.text, lineHeight: 20 },
  how: { fontSize: 13, color: Colors.muted, lineHeight: 19 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rank: { width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.selectedBg, color: Colors.primary, textAlign: 'center', lineHeight: 26, fontWeight: '800', overflow: 'hidden' },
  muted: { fontSize: 12, color: Colors.muted },
  percent: { fontSize: 20, fontWeight: '800', color: Colors.primary },
  story: { fontSize: 13, color: Colors.text, lineHeight: 19 },
  warning: { color: Colors.error, fontSize: 13, fontWeight: '600' },
  link: { color: Colors.accent, fontSize: 13, fontWeight: '600' },
  error: { color: Colors.error },
});

// TODO(you): the STORY texts are written for these 8 dummy people. Real users get no story,
// only the breakdown bars.
