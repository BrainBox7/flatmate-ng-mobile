import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { InterestRow } from '@/components/MatchCard';
import { Segmented } from '@/components/Segmented';
import { Colors } from '@/constants/brand';
import { getInterests } from '@/lib/api';
import type { InterestLists } from '@/types';
import { Image } from 'expo-image';

<Image
  source={require('../../../assets/images/icons/heart.svg')}
  style={{ width: 24, height: 24 }}
/>

const TABS = ['My Interests', 'Interested in me'] as const;


export default function InterestScreen() {
  const router = useRouter();

  const [tab, setTab] = useState<(typeof TABS)[number]>('My Interests');
  const [lists, setLists] = useState<InterestLists>({ mine: [], inbound: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

 // Reload every time this tab is opened, so a new "Show interest" appears straight away.
  useFocusEffect(
    useCallback(() => {
      let cancelled = false; // EXPLAIN: ignore the answer if the user already left this screen
      (async () => {
        try {
          const result = await getInterests();
          if (!cancelled) {
            setLists(result);
            setError(null);
          }
        } catch (e) {
          console.log('getInterests failed:', e);
          if (!cancelled) setError('Could not load your interests.');
        } finally {
          if (!cancelled) setLoading(false);
        }
      })();
      return () => {
        cancelled = true;
      };
    }, []),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

   const items = tab === 'My Interests' ? lists.mine : lists.inbound;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Interests</Text>
        <Segmented options={TABS} value={tab} onChange={setTab} />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        {items.length === 0 ? (
          <Text style={styles.muted}>
            {tab === 'My Interests'
              ? 'You have not shown interest in anyone yet. Tap the heart on a match.'
              : 'Nobody has shown interest yet.'}
          </Text>
        ) : (
          items.map((item) => (
            <InterestRow
              key={item.match.id}
              match={item.match}
              note={item.status === 'mutual' ? "It's a match! You like each other." : tab === 'My Interests' ? 'Waiting for a reply' : 'Likes you. Say yes back?'}
              onPress={() => router.push({ pathname: '/match/[id]', params: { id: item.match.id } })}
            />
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16, paddingBottom: 32, gap: 8 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.heading, marginBottom: 8 },
  muted: { color: Colors.muted, textAlign: 'center', fontSize: 15, marginTop: 24 },
  error: { color: Colors.error, fontSize: 14 },
});

