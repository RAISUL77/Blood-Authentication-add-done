import { Stack } from "expo-router";
import { useColorScheme } from 'react-native';

export default function _layout() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  return (
    <Stack
      screenOptions={{
        // Global dark theme settings
        headerStyle: {
          backgroundColor: isDarkMode ? '#121212' : '#FFFFFF',
        },
        headerTitleStyle: {
          color: isDarkMode ? '#FFFFFF' : '#000000',
          fontWeight: '600',
        },
        headerTintColor: isDarkMode ? '#E53E3E' : '#E53E3E', // Red for back button
        contentStyle: {
          backgroundColor: isDarkMode ? '#121212' : '#F5F5F5',
        }
      }}
    >
      <Stack.Screen
        name="Request"
        options={{
          headerShown: true,
          headerTitle: 'Add Request'
        }}
      />
      <Stack.Screen
        name="Requests"
        options={{
          headerShown: true,
          headerTitle: 'My Requests'
        }}
      />
      <Stack.Screen
        name="MyDonation"
        options={{
          headerShown: true,
          headerTitle: 'My Donations',
          headerBackTitle: 'Back', // Only visible on iOS
        }}
      />
      <Stack.Screen
        name="DonorList"
        options={{
          headerShown: true,
          headerTitle: 'View Donor List',
          headerBackTitle: 'Back', // Only visible on iOS
        }}
      />
    </Stack>
  );
}