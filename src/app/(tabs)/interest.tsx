// src/app/(tabs)/interest.tsx  ->  URL "/interest"
// People the user showed interest in, and whether they are interested back ("mutual").

import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MatchCard } from '@/components/MatchCard';
import { Colors } from '@/constants/brand';
import { getInterests } from '@/lib/api';
import type { Interest } from '@/types';

export default function InterestScreen() {
  const router = useRouter();

  const [items, setItems] = useState<Interest[]>([]);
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
            setItems(result);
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

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={items}
        keyExtractor={(i) => i.match.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListHeaderComponent={<Text style={styles.title}>Your interests</Text>}
        ListEmptyComponent={
          <Text style={styles.muted}>
            {error ?? 'You have not shown interest in anyone yet. Open a match and tap "Show interest".'}
          </Text>
        }
        renderItem={({ item }) => (
          <MatchCard
            match={item.match}
            note={item.status === 'mutual' ? "It's a match!" : 'Waiting for a reply'}
            onPress={() => router.push({ pathname: '/match/[id]', params: { id: item.match.id } })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, paddingBottom: 32, gap: 12 },
  row: { gap: 12 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.heading, marginBottom: 8 },
  muted: { color: Colors.muted, textAlign: 'center', fontSize: 15, marginTop: 24 },
});

