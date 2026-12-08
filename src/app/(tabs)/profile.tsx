import { useRouter, type Href } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Pill } from '@/components/Pill';
import { Colors } from '@/constants/brand';
import { resetTo } from '@/lib/navigation';
import { useSession } from '@/lib/session';
import { naira } from '@/lib/validation';

const MENU: { label: string; href: Href }[] = [
  { label: 'Manage Profile', href: '/manage-profile' },
  { label: 'Account Security', href: { pathname: '/info/[topic]', params: { topic: 'security' } } },
  { label: 'Notifications', href: '/notifications' },
  { label: 'Theme', href: { pathname: '/info/[topic]', params: { topic: 'theme' } } },
  { label: 'About Us', href: { pathname: '/info/[topic]', params: { topic: 'about' } } },
  { label: 'Help', href: { pathname: '/info/[topic]', params: { topic: 'help' } } },
  { label: 'FAQs', href: { pathname: '/info/[topic]', params: { topic: 'faqs' } } },
  { label: 'Matching demo (for the PM)', href: '/matching-demo' },
];

export default function ProfileScreen() {
  const router = useRouter();
  const session = useSession();
  const prefs = session.preferences;

  function onLogout() {
    // Forget everything in memory, then start over at the welcome screen with a clean
    // history, so Back cannot return into the app after logging out.
    session.reset();
    resetTo(router, '/');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile</Text>

        <View style={styles.top}>
          <View>
            <Avatar name={session.name} uri={session.photos[0]} size={96} />
            {/* the little shield on the avatar */}
            <View style={styles.shield}>
              <Text style={styles.shieldText}>✓</Text>
            </View>
          </View>
          <Text style={styles.name}>{session.name || 'Your name'}</Text>
          <Text style={styles.bio}>{session.bio || 'No intro yet. Add one in Manage Profile.'}</Text>
          <View style={styles.tags}>
            <Pill text={session.mode === 'haver' ? 'Has a room' : 'Needs a room'} tone="green" />
            {prefs ? <Pill text={prefs.area} /> : null}
            {prefs ? <Pill text={`${naira(prefs.budgetMin)} - ${naira(prefs.budgetMax)}`} /> : null}
            {session.lifestyle.cleanliness ? <Pill text={session.lifestyle.cleanliness} /> : null}
            {session.lifestyle.smoking ? <Pill text={session.lifestyle.smoking} /> : null}
          </View>
        </View>

        {/* Identity banner. TODO(you): real verification status comes from the backend. */}
        <View style={styles.banner}>
          <Text style={styles.bannerText}>Your Identity</Text>
          <View style={styles.bannerPill}>
            <Text style={styles.bannerPillText}>✓ Verified</Text>
          </View>
        </View>

        <View style={styles.menu}>
          {MENU.map((item, i) => (
            <Pressable key={item.label} style={[styles.menuRow, i > 0 && styles.menuBorder]} onPress={() => router.push(item.href)}>
              <Text style={styles.menuText}>{item.label}</Text>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
          <Pressable style={[styles.menuRow, styles.menuBorder]} onPress={onLogout}>
            <Text style={[styles.menuText, { color: Colors.error }]}>Logout</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 16, paddingBottom: 40, gap: 16 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.heading },
  top: { alignItems: 'center', gap: 8 },
  shield: { position: 'absolute', right: 0, bottom: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.verified, borderWidth: 2, borderColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  shieldText: { color: Colors.onPrimary, fontWeight: '800', fontSize: 14 },
  name: { fontSize: 22, fontWeight: '800', color: Colors.heading },
  bio: { fontSize: 14, color: Colors.muted, textAlign: 'center', lineHeight: 20, paddingHorizontal: 12 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'center' },
  banner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: Colors.primary, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12 },
  bannerText: { color: Colors.onPrimary, fontWeight: '700', fontSize: 15 },
  bannerPill: { backgroundColor: Colors.onPrimary, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 4 },
  bannerPillText: { color: Colors.primary, fontWeight: '700', fontSize: 13 },
  menu: { backgroundColor: Colors.card, borderRadius: 16, borderWidth: 1, borderColor: Colors.softBorder, overflow: 'hidden' },
  menuRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 15 },
  menuBorder: { borderTopWidth: 1, borderTopColor: Colors.softBorder },
  menuText: { fontSize: 15, color: Colors.heading, fontWeight: '500' },
  chevron: { fontSize: 22, color: Colors.muted },
});
