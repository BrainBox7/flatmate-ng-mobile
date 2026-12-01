import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/brand';

type Props = {
    label: string;
    options: string[];
    value: string; // the chosen option, or '' if nothing chosen yet
    onChange: (value: string) => void;
    error?: string | null;
};

export function ChoiceGroup({ label, options, value, onChange, error }: Props) {
    return (
        <View style={styles.wrap}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.row}>
                {options.map((option) => {
                    const selected = option === value;
                    return (
                        <Pressable
                            key={option}
                            onPress={() => onChange(option)}
                            style={[styles.chip, selected && styles.chipSelected]}
                            // Helps screen readers say "selected".
                            accessibilityRole="button"
                            accessibilityState={{ selected }}
                        >
                            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{option}</Text>
                        </Pressable>
                    );
                })}
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
        </View>
    );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  label: { fontSize: 16, fontWeight: '600', color: Colors.heading },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, // wrap = go to the next line when full
  chip: {
    borderWidth: 1,
    borderColor: Colors.softBorder,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: Colors.background,
  },
  chipSelected: { borderColor: Colors.primary, backgroundColor: Colors.selectedBg },
  chipText: { fontSize: 14, color: Colors.text },
  chipTextSelected: { color: Colors.primary, fontWeight: '600' },
  error: { color: Colors.error, fontSize: 13 },
});
