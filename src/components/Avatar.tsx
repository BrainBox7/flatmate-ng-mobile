// src/components/Avatar.tsx
// A round picture, or the first letter on a coloured circle when there is no picture.
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/brand';

type Props = { name: string; uri?: string; size?: number };

export function Avatar({ name, uri, size = 44 }: Props) {
  return (
    <View style={[styles.circle, { width: size, height: size, borderRadius: size / 2 }]}>
      {uri ? (
        <Image source={{ uri }} style={styles.fill} contentFit="cover" />
      ) : (
        <Text style={[styles.letter, { fontSize: size * 0.42 }]}>{(name || '?').charAt(0)}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  circle: { backgroundColor: Colors.selectedBg, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  fill: { width: '100%', height: '100%' },
  letter: { color: Colors.primary, fontWeight: '700' },
});
