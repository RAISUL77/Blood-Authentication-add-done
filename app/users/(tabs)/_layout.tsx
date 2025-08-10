import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { useColorScheme } from 'react-native';

export default function _layout() {
  const colorScheme = useColorScheme();
  const isDarkMode = colorScheme === 'dark';

  return (
    <Tabs
      screenOptions={({ route }) => ({
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = "home-outline";

          if (route.name === "index") iconName = "home-outline";
          else if (route.name === "Donate") iconName = "heart-outline";
          else if (route.name === "Profile") iconName = "person-outline";

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#E53E3E", // Keep red for active tab
        tabBarInactiveTintColor: isDarkMode ? "#A0AEC0" : "gray",
        headerTitleAlign: "center",
        // Dark theme styles
        tabBarStyle: {
          backgroundColor: isDarkMode ? '#121212' : '#FFFFFF',
          borderTopColor: isDarkMode ? '#2D3748' : '#E2E8F0',
        },
        headerStyle: {
          backgroundColor: isDarkMode ? '#1A202C' : '#FFFFFF',
        },
        headerTitleStyle: {
          color: isDarkMode ? '#FFFFFF' : '#1A202C',
        },
        headerTintColor: isDarkMode ? '#FFFFFF' : '#1A202C',
      })}
    >
      <Tabs.Screen
        name="index"
        options={{
          headerTitle: "Home",
        }}
      />
      <Tabs.Screen
        name="Donate"
        options={{
          headerTitle: "Donate",
        }}
      />
      <Tabs.Screen
        name="Profile"
        options={{
          headerTitle: "Profile",
        }}
      />
    </Tabs>
  );
}