// src/app/notifications.tsx  ->  URL "/notifications"   (Figma: Notification)
// Notifications grouped by day, with an unread dot and a "..." menu per row.
// It sits OUTSIDE (tabs) so it opens full screen with a Back arrow.

import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/brand';
import { deleteNotification, getNotifications, markNotificationRead } from '@/lib/api';
import type { AppNotification } from '@/types';

const DAYS = ['Today', 'Yesterday', 'Earlier'] as const;
const GLYPH: Record<AppNotification['kind'], string> = { interest: '♡', match: '♥', verified: '✓', tip: 'ⓘ' };

export default function NotificationsScreen() {
  const router = useRouter();
  const [items, setItems] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setItems(await getNotifications());
    } catch (e) {
      console.log('getNotifications failed:', e);
      setError('Could not load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // EXPLAIN: "optimistic update": change the screen first, tell the server after. It feels
  // instant. If the server call fails you would undo the change (a TODO below).
  async function open(n: AppNotification) {
    setItems((old) => old.map((x) => (x.id === n.id ? { ...x, read: true } : x)));
    markNotificationRead(n.id).catch((e) => console.log('markRead failed:', e));
    if (n.matchId) router.push({ pathname: '/match/[id]', params: { id: n.matchId } });
  }

  function menu(n: AppNotification) {
    // Alert.alert with buttons = a tiny native menu. Good enough for "..." on a phone.
    Alert.alert(n.title, undefined, [
      { text: n.read ? 'Mark as unread (not built)' : 'Mark as read', onPress: () => open({ ...n, matchId: undefined }) },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setItems((old) => old.filter((x) => x.id !== n.id));
          deleteNotification(n.id).catch((e) => console.log('delete failed:', e));
        },
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  }

  async function markAll() {
    setItems((old) => old.map((x) => ({ ...x, read: true })));
    await markNotificationRead('all').catch((e) => console.log('markAll failed:', e));
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.bar}>
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityLabel="Back">
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Notification</Text>
        <Pressable onPress={markAll} hitSlop={12}>
          <Text style={styles.link}>Read all</Text>
        </Pressable>
      </View>

      {loading ? (
        <ActivityIndicator style={styles.spinner} color={Colors.primary} />
      ) : (
        <ScrollView contentContainerStyle={styles.content}>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {items.length === 0 && !error ? <Text style={styles.muted}>No notifications.</Text> : null}
          {DAYS.map((day) => {
            const group = items.filter((n) => n.day === day);
            if (group.length === 0) return null;
            return (
              <View key={day} style={styles.group}>
                <Text style={styles.day}>{day}</Text>
                {group.map((n) => (
                  <Pressable key={n.id} style={styles.row} onPress={() => open(n)}>
                    <View style={styles.icon}>
                      <Text style={styles.iconText}>{GLYPH[n.kind]}</Text>
                    </View>
                    <View style={styles.flex}>
                      <Text style={[styles.rowTitle, !n.read && styles.unread]}>{n.title}</Text>
                      <Text style={styles.body}>{n.body}</Text>
                      <Text style={styles.time}>{n.time}</Text>
                    </View>
                    {!n.read ? <View style={styles.dot} /> : null}
                    <Pressable onPress={() => menu(n)} hitSlop={10} accessibilityLabel="More">
                      <Text style={styles.more}>⋮</Text>
                    </Pressable>
                  </Pressable>
                ))}
              </View>
            );
          })}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safe: { flex: 1, backgroundColor: Colors.background },
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  back: { fontSize: 34, color: Colors.heading, lineHeight: 36 },
  title: { fontSize: 18, fontWeight: '700', color: Colors.heading },
  link: { color: Colors.primary, fontWeight: '600', fontSize: 14 },
  spinner: { marginTop: 40 },
  content: { padding: 16, gap: 18 },
  group: { gap: 8 },
  day: { fontSize: 13, fontWeight: '700', color: Colors.muted },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: Colors.card, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: Colors.softBorder },
  icon: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.selectedBg, alignItems: 'center', justifyContent: 'center' },
  iconText: { color: Colors.primary, fontSize: 16, fontWeight: '700' },
  rowTitle: { fontSize: 14, color: Colors.heading, fontWeight: '500' },
  unread: { fontWeight: '800' },
  body: { fontSize: 12, color: Colors.muted, marginTop: 2 },
  time: { fontSize: 11, color: Colors.muted, marginTop: 2 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.primary },
  more: { fontSize: 20, color: Colors.muted, paddingHorizontal: 4 },
  muted: { color: Colors.muted, textAlign: 'center', marginTop: 24 },
  error: { color: Colors.error },
});

