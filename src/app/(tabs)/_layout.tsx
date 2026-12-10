import { Redirect, Tabs } from 'expo-router';
import { Text, type ColorValue } from 'react-native';

import { Colors } from '@/constants/brand';
import { useSession } from '@/lib/session';

const icon = (glyph: string) =>
  function TabIcon({ color }: { color: ColorValue }) {
    return <Text style={{ color, fontSize: 20 }}>{glyph}</Text>;
  };

export default function TabsLayout() {
  const session = useSession();

  // ROUTE GUARD: no token = not logged in = no tabs.
  if (!session.ready) return null; // still reading the saved login
  if (!session.token) return <Redirect href="/" />;

  return (
       <Tabs
      screenOptions={{
        headerShown: false, // each tab draws its own title
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.muted,
        tabBarStyle: { backgroundColor: Colors.background, borderTopColor: Colors.softBorder, height: 66 },
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
      }}
    >
      {/* The ORDER of these lines is the order of the tabs. `name` = the file name. */}
     <Tabs.Screen name="matches" options={{ title: 'Matches', tabBarIcon: icon('⌂') }} />
      <Tabs.Screen name="interest" options={{ title: 'Interest', tabBarIcon: icon('♡') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('☺') }} />
    </Tabs>
  );
}
