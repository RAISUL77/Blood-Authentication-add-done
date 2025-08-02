import { auth, db } from "@/firebaseConfig";
import { router, Stack } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { get, ref } from 'firebase/database';
import { useEffect } from 'react';
import { Alert, LogBox } from 'react-native';
LogBox.ignoreAllLogs(true);

export default function RootLayout() {
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        router.replace("/login");
        return;
      }

      try {
        const userRef = ref(db, "users/" + user.uid);
        const snapshot = await get(userRef);

        if (snapshot.exists()) {
          const userData = snapshot.val();
          const role = userData.role;

          if (role === "bloodBank") {
            router.replace("/login");
          } else {
            router.replace("/users/(tabs)");
          }
        } else {
          router.replace("/login");
        }
      } catch (error: any) {
        Alert.alert("Error", error.message);
      }
    });

    // Clean up listener on unmount
    return () => unsubscribe();
  }, []);
  return (
    <Stack initialRouteName="login">
      <Stack.Screen
        name="login"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="register"
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="+not-found"
        options={{
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="users"
        options={{
          headerShown: false,
        }}
      />

    </Stack>
  );
}
