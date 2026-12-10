
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { ChoiceGroup } from '@/components/ChoiceGroup';
import { MatchCard } from '@/components/MatchCard';
import { Colors } from '@/constants/brand';
import { cancelInterest, getInterests, getMatches, getUnreadCount, showInterest } from '@/lib/api';
import { LAGOS_AREAS, PET_FILTERS, SORT_OPTIONS, type SortOption } from '@/lib/options';
import { useSession } from '@/lib/session';
import type { Match } from '@/types';
import { Image } from 'expo-image';

<Image
  source={require('../../../assets/images/icons/heart.svg')}
  style={{ width: 24, height: 24 }}
/>

export default function MatchesScreen() {
  const router = useRouter();
  const session = useSession();

  // EXPLAIN: a screen that loads data is always in one of three states: loading, failed,
  // or has data. Beginners build only the happy one. Real apps build all three.
  const [matches, setMatches] = useState<Match[]>([]);
  const [liked, setLiked] = useState<Set<string>>(new Set()); // ids of people I showed interest in
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true); // true only for the very first load
  const [refreshing, setRefreshing] = useState(false); // true during pull-to-refresh
  const [error, setError] = useState<string | null>(null);

  // Search + filter + sort. All of them are just state; the list below is DERIVED from them.
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortOption>('Best match');
  const [city, setCity] = useState('Any');
  const [pets, setPets] = useState('Any');
  const [filterOpen, setFilterOpen] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      // Three requests at the same time instead of one after the other.
      const [people, interests, count] = await Promise.all([getMatches(), getInterests(), getUnreadCount()]);
      setMatches(people);
      setLiked(new Set(interests.mine.map((i) => i.match.id)));
      setUnread(count);
    } catch (e) {
      console.log('load matches failed:', e); // the real error is for YOU (check the terminal)
      setError('Could not load your matches.'); // the user gets a plain sentence
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // EXPLAIN: useFocusEffect runs EVERY time the screen comes into view, not just the first
  // time. So after blocking someone, or reading notifications, this screen refreshes itself.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function toggleLike(m: Match) {
    const wasLiked = liked.has(m.id);
    try {
      if (wasLiked) await cancelInterest(m.id);
      else await showInterest(m.id);
      setLiked((old) => {
        const next = new Set(old);
        if (wasLiked) next.delete(m.id);
        else next.add(m.id);
        return next;
      });
    } catch (e) {
      console.log('toggle interest failed:', e);
    }
  }

  // EXPLAIN: useMemo remembers the result and only recalculates when something it reads
  // changes, instead of on every single re-draw. Order of work: filter first, then sort.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = matches.filter(
      (m) =>
        (!q || m.name.toLowerCase().includes(q) || m.area.toLowerCase().includes(q)) &&
        (city === 'Any' || m.area === city) &&
        (pets === 'Any' || m.lifestyle.pets === pets),
    );
    // [...list] copies first: .sort() changes the array it is called on, and state must not be changed.
    const sorted = [...list];
    if (sort === 'Age') sorted.sort((a, b) => a.age - b.age);
    if (sort === 'Budget') sorted.sort((a, b) => a.budgetMin - b.budgetMin);
    if (sort === 'City') sorted.sort((a, b) => a.area.localeCompare(b.area));
    return sorted; // 'Best match' keeps the server order (highest score first)
  }, [matches, query, sort, city, pets]);

  const filtersOn = sort !== 'Best match' || city !== 'Any' || pets !== 'Any';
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
            <View style={styles.topRow}>
              <Avatar name={session.name} uri={session.photos[0]} size={44} />
              <View style={styles.flex}>
                <Text style={styles.greeting}>Good day</Text>
                <Text style={styles.name}>{session.name || firstName}</Text>
              </View>
              <Pressable style={styles.bell} onPress={() => router.push('/notifications')} accessibilityLabel="Notifications">
                <Text style={styles.bellText}>🔔</Text>
                {unread > 0 ? (
                  <View style={styles.dot}>
                    <Text style={styles.dotText}>{unread}</Text>
                  </View>
                ) : null}
              </Pressable>
            </View>

            <View style={styles.searchRow}>
              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search by name or area"
                placeholderTextColor={Colors.muted}
                style={[styles.search, styles.flex]}
                autoCapitalize="none"
              />
              <Pressable style={[styles.filterBtn, filtersOn && styles.filterOn]} onPress={() => setFilterOpen(true)}>
                <Text style={[styles.filterText, filtersOn && styles.filterTextOn]}>Filter</Text>
              </Pressable>
            </View>
            <Text style={styles.title}>Match List</Text>
          </View>
        }
        ListEmptyComponent={
          <Text style={styles.muted}>
            {query || filtersOn ? 'Nobody matches that search or filter.' : 'No matches yet. Check back soon.'}
          </Text>
        }
        renderItem={({ item }) => (
          <MatchCard
            match={item}
            liked={liked.has(item.id)}
            onToggleLike={() => toggleLike(item)}
            // EXPLAIN: typedRoutes is on, so Expo checks this path exists. For a [id] route,
            // `pathname` is the file's name and `params` fills in the [id] part.
            onPress={() => router.push({ pathname: '/match/[id]', params: { id: item.id } })}
          />
        )}
      />

      {/* EXPLAIN: Modal draws a sheet on top of everything. `visible` is the on/off switch. */}
      <Modal visible={filterOpen} transparent animationType="slide" onRequestClose={() => setFilterOpen(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.sheetTitle}>Filter and sort</Text>
            <ScrollView contentContainerStyle={styles.sheetBody}>
            <ChoiceGroup label="Sort by" options={[...SORT_OPTIONS]} value={sort} onChange={(v) => setSort(v as SortOption)} />
            <ChoiceGroup label="City" options={['Any', ...LAGOS_AREAS]} value={city} onChange={setCity} />
            <ChoiceGroup label="Pets" options={PET_FILTERS} value={pets} onChange={setPets} />
            </ScrollView>
            <View style={styles.sheetButtons}>
              <View style={styles.flex}>
                <Button
                  title="Reset"
                  variant="outline"
                  onPress={() => {
                    setSort('Best match');
                    setCity('Any');
                    setPets('Any');
                  }}
                />
              </View>
              <View style={styles.flex}>
                <Button title="Done" onPress={() => setFilterOpen(false)} />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
  list: { padding: 16, paddingBottom: 32, gap: 12 },
  row: { gap: 12 },
  header: { gap: 12, marginBottom: 4 },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  greeting: { fontSize: 12, color: Colors.muted },
  name: { fontSize: 16, fontWeight: '700', color: Colors.heading },
  bell: { width: 40, height: 40, borderRadius: 20, backgroundColor: Colors.card, alignItems: 'center', justifyContent: 'center' },
  bellText: { fontSize: 18 },
  dot: { position: 'absolute', top: -2, right: -2, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: Colors.error, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  dotText: { color: Colors.onPrimary, fontSize: 11, fontWeight: '700' },
  searchRow: { flexDirection: 'row', gap: 8 },
  search: { height: 46, borderRadius: 14, borderWidth: 1, borderColor: Colors.softBorder, paddingHorizontal: 16, fontSize: 15, color: Colors.text, backgroundColor: Colors.background },
  filterBtn: { height: 46, paddingHorizontal: 16, borderRadius: 14, borderWidth: 1, borderColor: Colors.primary, justifyContent: 'center', backgroundColor: Colors.background },
  filterOn: { backgroundColor: Colors.primary },
  filterText: { color: Colors.primary, fontWeight: '600' },
  filterTextOn: { color: Colors.onPrimary },
  title: { fontSize: 20, fontWeight: '800', color: Colors.heading },
  muted: { color: Colors.muted, textAlign: 'center', fontSize: 15 },
  error: { color: Colors.error, fontSize: 16, textAlign: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheet: { backgroundColor: Colors.background, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, gap: 14, maxHeight: '85%' },
  sheetBody: { gap: 14 },
  sheetTitle: { fontSize: 20, fontWeight: '800', color: Colors.heading },
  sheetButtons: { flexDirection: 'row', gap: 12 },
});

