import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function _layout() {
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
        tabBarActiveTintColor: "#E53E3E",
        tabBarInactiveTintColor: "gray",
        headerTitleAlign: "center",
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
