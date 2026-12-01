
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { MatchCard } from '@/components/MatchCard';
import { Colors } from '@/constants/brand';
import { getMatches } from '@/lib/api';
import { useSession } from '@/lib/session';
import type { Match } from '@/types';

export default function MatchesScreen() {
  const router = useRouter();
  const session = useSession();

  
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true); // true only for the very first load
  const [refreshing, setRefreshing] = useState(false); // true during pull-to-refresh
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const load = useCallback(async () => {
    setError(null);
    try {
      setMatches(await getMatches());
    } catch (e) {
      console.log('getMatches failed:', e); // the real error is for YOU (check the terminal)
      setError('Could not load your matches.'); // the user gets a plain sentence
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // EXPLAIN: useFocusEffect runs EVERY time the screen comes into view, not just the first
  // time. So after the user edits their preferences, the scores here refresh by themselves.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // EXPLAIN: useMemo remembers the filtered list and only recalculates when `matches` or
  // `query` change, instead of on every single re-draw.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return matches;
    return matches.filter((m) => m.name.toLowerCase().includes(q) || m.area.toLowerCase().includes(q));
  }, [matches, query]);

  const firstName = session.name.split(' ')[0] || 'there';

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.primary} />
        {/* The free Render server sleeps. The first call can be slow, so say so. */}
        <Text style={styles.muted}>Finding your matches...</Text>
      </View>
    );
  }

  if (error && matches.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <Button
          title="Try again"
          onPress={() => {
            setLoading(true);
            load();
          }}
        />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={visible}
        keyExtractor={(m) => m.id} // React needs a unique key per row
        numColumns={2} // Figma shows two columns
        columnWrapperStyle={styles.row} // the gap between the two columns
        contentContainerStyle={styles.list}
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          load();
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.greeting}>Hi {firstName}</Text>
            <Text style={styles.title}>Your matches</Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder="Search by name or area"
              placeholderTextColor={Colors.muted}
              style={styles.search}
              autoCapitalize="none"
            />
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.muted}>
            {query ? 'Nobody matches that search.' : 'No matches yet. Check back soon.'}
          </Text>
        }
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            // EXPLAIN: typedRoutes is on, so Expo checks this path exists. For a [id] route,
            // `pathname` is the file's name and `params` fills in the [id] part.
            onPress={() => router.push({ pathname: '/match/[id]', params: { id: item.id } })}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  center: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  list: { padding: 16, paddingBottom: 32, gap: 12 },
  row: { gap: 12 },
  header: { gap: 8, marginBottom: 8 },
  greeting: { fontSize: 15, color: Colors.muted },
  title: { fontSize: 28, fontWeight: '800', color: Colors.heading },
  search: {
    height: 48,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.softBorder,
    paddingHorizontal: 16,
    fontSize: 16,
    color: Colors.text,
    backgroundColor: Colors.background,
    marginTop: 4,
  },
  muted: { color: Colors.muted, textAlign: 'center', fontSize: 15 },
  error: { color: Colors.error, fontSize: 16, textAlign: 'center' },
});


