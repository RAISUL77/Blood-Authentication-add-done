

import { Stack } from 'expo-router';

export default function TabsLayout() {
  return (
    <Stack>
      <Stack.Screen name="Home" options={{
        headerTitle: "Home",
        headerTitleAlign: "center",
      }} />
      <Stack.Screen name="Profile" options={{
        headerTitle: "Profile",
        headerTitleAlign: "center",
      }} />
      <Stack.Screen name="Blood" options={{
        headerTitle: "Blood",
        headerTitleAlign: "center",
      }} />
      <Stack.Screen name="logout" options={{
        headerTitle: "Logout",
        headerTitleAlign: "center",
      }} />
      <Stack.Screen name="+not-found" options={{
        headerShown: false,
      }} />
    </Stack>
  );
}
