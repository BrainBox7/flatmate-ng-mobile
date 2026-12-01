import { Text, View, StyleSheet, ActivityIndicator, FlatList, } from 'react-native';
import { Colors } from '../constants/brand';
import { useEffect, useState } from 'react';
import { useRouter } from 'expo-router';

export default function Matches() {
    const [matches, setMatches] = useState([]);
    const [loading, setloading] = useState(true);
    const [ error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function load() {
           // try { call getMatches(), then setMatches (result) }
           // catch (e) { setError('Failed to load matches'); }
           // finally { setLoading(false); }
        }
        load();
    }, []);

    if (loading) {
        return (
            <View style={styles.container}>
                <ActivityIndicator size="large" color={Colors.primary} />
            </View>
        );
    }

const MATCHES = [
  { id: '1', name: 'Amaka', age: 24, score: 87 },
  { id: '2', name: 'Tunde', age: 27, score: 79 },
  { id: '3', name: 'Chioma', age: 23, score: 72 },
];

//export default function Matches() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Your matches</Text>
      {MATCHES.map((m) => (
        <Text key={m.id} style={styles.name}>
          {m.name}, {m.age} - {m.score}% match
        </Text>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, backgroundColor: 'white' },
  title: { fontSize: 28, fontWeight: 'bold', color: 'black', marginBottom: 16 },
  name: { fontSize: 18, color: 'black', marginBottom: 8 },
});
