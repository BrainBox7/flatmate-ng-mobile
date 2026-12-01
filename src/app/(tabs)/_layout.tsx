

import { Tabs } from 'expo-router';

import { Colors } from '@/constants/brand';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // each tab draws its own title
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.muted,
        tabBarStyle: { backgroundColor: Colors.background, borderTopColor: Colors.softBorder, height: 64 },
        tabBarLabelStyle: { fontSize: 14, fontWeight: '600' },
        // No icons yet: text-only tabs are clear and need no extra library.
        // TODO(you): add icons. Install @expo/vector-icons if needed (check it is allowed first)
        // and use tabBarIcon: ({ color }) => <Ionicons name="heart" color={color} size={22} />.
        tabBarIconStyle: { display: 'none' },
        // Centre the label vertically now that the icon is hidden.
        tabBarItemStyle: { justifyContent: 'center' },
      }}
    >
      {/* The ORDER of these lines is the order of the tabs. `name` = the file name. */}
      <Tabs.Screen name="matches" options={{ title: 'Matches' }} />
      <Tabs.Screen name="interest" options={{ title: 'Interest' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
