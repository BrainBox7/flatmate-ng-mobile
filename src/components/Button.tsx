import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { Colors } from '@/constants/brand';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'text';
  disabled?: boolean;
  loading?: boolean; 
};

export function Button({ title, onPress, variant = 'primary', disabled, loading }: Props) {
  const blocked = disabled || loading;
  const filled = variant === 'primary';

  return (
    <Pressable
      onPress={onPress}
      disabled={blocked}
      // EXPLAIN: style can be a function. Pressable tells you `pressed` (finger is down),
      // so you can dim the button while it is being pressed.
      style={({ pressed }) => [
        styles.base,
        filled && styles.filled,
        variant === 'outline' && styles.outline,
        variant === 'text' && styles.textOnly,
        blocked && styles.blocked,
        pressed && !blocked && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={filled ? Colors.onPrimary : Colors.primary} />
      ) : (
        <Text style={[styles.label, filled ? styles.labelOnFill : styles.labelGreen]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 54,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  filled: { backgroundColor: Colors.primary },
  outline: { borderWidth: 1.5, borderColor: Colors.primary, backgroundColor: Colors.background },
  textOnly: { minHeight: 40 },
  blocked: { opacity: 0.5 },
  pressed: { opacity: 0.8 },
  label: { fontSize: 16, fontWeight: '600' },
  labelOnFill: { color: Colors.onPrimary },
  labelGreen: { color: Colors.primary },
});
