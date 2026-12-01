// src/components/Screen.tsx
// The outer shell of every screen. One file means every screen gets the same:
//   - a white background (so dark mode cannot turn the page black)
//   - safe areas (so content stays clear of the notch and the home bar)
//   - a keyboard that pushes the form up instead of covering it
//   - optional scrolling and an optional pinned footer (for the Next button)

import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, spacing } from '@/constants/brand';

type Props = {
  children: ReactNode;
  scroll?: boolean; // default true. Use false for screens that scroll themselves (FlatList).
  footer?: ReactNode; // pinned to the bottom, outside the scrolling area
};

export function Screen({ children, scroll = true, footer }: Props) {
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {scroll ? (
          <ScrollView
            contentContainerStyle={styles.content}
            // EXPLAIN: without this, the first tap on a button while the keyboard is open
            // only closes the keyboard and the button does nothing. That feels broken.
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[styles.flex, styles.content]}>{children}</View>
        )}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  flex: { flex: 1 },
  content: { padding: spacing.lg, paddingBottom: spacing.xl, gap: spacing.md },
  footer: {
    padding: spacing.md,
    paddingHorizontal: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.softBorder,
    backgroundColor: Colors.background,
    gap: spacing.sm,
  },
});
