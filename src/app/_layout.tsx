import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { SessionProvider } from '@/lib/session';

export default function RootLayout() {
  return (
    // EXPLAIN: SessionProvider wraps everything, so every screen can call useSession().
    <SessionProvider>
      {/* Dark icons (clock, battery) on our white screens. */}
      <StatusBar style="dark" />

      {/* EXPLAIN: Stack = screens pile up like cards. router.push() adds one on top,
          router.back() removes it, router.replace() swaps the top one. */}
      <Stack
        screenOptions={{
          // Our screens draw their own header (StepHeader), so hide the default one.
          headerShown: false,
          // Keeps the dark-mode starter background from showing between transitions.
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      />
      
    </SessionProvider>
  );
}
