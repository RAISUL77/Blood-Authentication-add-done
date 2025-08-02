import { Stack } from "expo-router";

export default function _layout() {
  return (
    <Stack>
        <Stack.Screen
            name="Request"
            options={{
            headerShown: false
            }}
        />
        <Stack.Screen
            name="Requests"
            options={{
            headerShown: false
            }}
        />
        
    </Stack>
  )
}