// src/app/(tabs)/profile.tsx  ->  URL "/profile"
// The user's own details, shortcuts to edit them, and Log out.

import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Colors } from '@/constants/brand';
import { resetTo } from '@/lib/navigation';
import { LIFESTYLE_QUESTIONS } from '@/lib/options';
import { useSession } from '@/lib/session';
import { naira } from '@/lib/validation';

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
          <View style={styles.avatar}>
            {session.photos[0] ? (
              <Image source={{ uri: session.photos[0] }} style={styles.avatarImage} contentFit="cover" />
            ) : (
              <Text style={styles.avatarLetter}>{(session.name || '?').charAt(0)}</Text>
            )}
          </View>
          <Text style={styles.name}>{session.name || 'Your name'}</Text>
          <Text style={styles.muted}>{session.email}</Text>
          <Text style={styles.chip}>{session.mode === 'haver' ? 'Has a room' : 'Needs a room'}</Text>
        </View>

        <Section title="What you are looking for" onEdit={() => router.push('/preferences')}>
          {prefs ? (
            <>
              <Row label="Area" value={prefs.area} />
              <Row label="Budget" value={`${naira(prefs.budgetMin)} to ${naira(prefs.budgetMax)}`} />
              <Row label="Move in" value={prefs.moveIn} />
              <Row label="Flatmate" value={`${prefs.genderPref}, ${prefs.ageRange}`} />
            </>
          ) : (
            <Text style={styles.muted}>Not set yet.</Text>
          )}
        </Section>

        <Section title="Your lifestyle" onEdit={() => router.push('/lifestyle')}>
          {Object.keys(session.lifestyle).length > 0 ? (
            LIFESTYLE_QUESTIONS.map((q) => <Row key={q.key} label={q.label} value={session.lifestyle[q.key] ?? '-'} />)
          ) : (
            <Text style={styles.muted}>Not set yet.</Text>
          )}
        </Section>

        <Section title="About you" onEdit={() => router.push('/about')}>
          <Text style={styles.body}>{session.bio || 'No intro yet.'}</Text>
        </Section>

        <Button title="Log out" variant="outline" onPress={onLogout} />
      </ScrollView>
    </SafeAreaView>
  );
}

// EXPLAIN: small helper components kept in the same file because only THIS screen uses them.
// If a second screen needs one, move it to src/components.
function Section({ title, onEdit, children }: { title: string; onEdit: () => void; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>{title}</Text>
        <Text style={styles.edit} onPress={onEdit}>
          Edit
        </Text>
      </View>
      {children}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 16, paddingBottom: 40, gap: 16 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.heading },
  top: { alignItems: 'center', gap: 4 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.softBorder,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    marginBottom: 8,
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarLetter: { fontSize: 40, fontWeight: '700', color: Colors.muted },
  name: { fontSize: 22, fontWeight: '700', color: Colors.heading },
  muted: { color: Colors.muted, fontSize: 14 },
  chip: {
    marginTop: 6,
    color: Colors.primary,
    backgroundColor: Colors.selectedBg,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: 'hidden',
    fontSize: 13,
    fontWeight: '600',
  },
  section: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 16,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.softBorder,
  },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: Colors.heading },
  edit: { color: Colors.primary, fontWeight: '600', fontSize: 15 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  rowLabel: { flex: 1, color: Colors.muted, fontSize: 14 },
  rowValue: { flex: 1, color: Colors.text, fontSize: 14, textAlign: 'right', fontWeight: '500' },
  body: { color: Colors.text, fontSize: 15, lineHeight: 22 },
});


