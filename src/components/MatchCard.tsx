import { StyleSheet, Text, View, Pressable } from 'react-native';
import { Colors } from '../constants/brand';
import { Image } from 'expo-image';
import { Match } from '../types';

type Props = {
  match: Match;
  onPress: () => void;
  note?: string; // optional line under the name, e.g. "It's a match!"
};

export function MatchCard({ match, onPress, note }: Props) {
  return (
    <Pressable style={styles.card} onPress={onPress}>
      <View style={styles.photoBox}>
        {match.photoUrl ? (
          <Image source={{ uri: match.photoUrl }} style={styles.photo} contentFit="cover" />
        ) : (
          // No photo yet? Show the first letter on a grey box instead of an empty hole.
          <Text style={styles.initial}>{match.name.charAt(0)}</Text>
        )}

        {/* EXPLAIN: position 'absolute' places this on top of the photo box, in the corner. */}
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{match.score}% Match</Text>
        </View>
      </View>

      <View style={styles.body}>
        <Text style={styles.name}>
          {match.name}, {match.age}
        </Text>
        <Text style={styles.area}>{match.area}</Text>
        {match.verified ? <Text style={styles.verified}>Verified</Text> : null}
        {note ? <Text style={styles.note}>{note}</Text> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1, // in a two-column grid, both cards share the width equally
    backgroundColor: Colors.card,
    borderRadius: 16,
    overflow: 'hidden', // photo corners follow the card's rounded corners
    borderWidth: 1,
    borderColor: Colors.softBorder,
  },
  photoBox: {
    height: 150,
    backgroundColor: Colors.softBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photo: { width: '100%', height: '100%' },
  initial: { fontSize: 48, fontWeight: '700', color: Colors.muted },
  badge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: { color: Colors.onPrimary, fontSize: 12, fontWeight: '600' },
  body: { padding: 12, gap: 2 },
  name: { fontSize: 16, fontWeight: '600', color: Colors.heading },
  area: { fontSize: 13, color: Colors.muted },
  verified: { fontSize: 12, fontWeight: '600', color: Colors.verified, marginTop: 2 },
  note: { fontSize: 13, fontWeight: '600', color: Colors.primary, marginTop: 2 },
}); 