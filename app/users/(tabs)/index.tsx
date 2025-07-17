

import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Home() {
  const router = useRouter();
  // State for pressed effect
  const [pressedBtn, setPressedBtn] = useState('');
  const buttons = [
    { label: 'Profile', route: '/users/(tabs)/Profile' },
    { label: 'Request for Blood', route: '/screens/Request' },
    { label: 'Logout', route: '/(tabs)/logout' },
  ];
  return (
    <View style={styles.container}>
      <View style={styles.headerBox}>
        <Image source={require('@/assets/images/partial-react-logo.png')} style={styles.logo} />
        <Text style={styles.title}>Welcome to Blood Connect</Text>
        <Text style={styles.subtitle}>Find and help blood donors & recipients easily</Text>
      </View>
      <View style={styles.buttonContainer}>
        {buttons.map((btn) => (
          <TouchableOpacity
            key={btn.label}
            style={[
              styles.moduleButton,
              pressedBtn === btn.label && styles.moduleButtonPressed,
            ]}
            activeOpacity={0.7}
            onPressIn={() => setPressedBtn(btn.label)}
            onPressOut={() => setPressedBtn('')}
            onPress={() => router.push(btn.route as any)}
          >
            <Text style={styles.moduleButtonText}>{btn.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {/* Info box removed as requested */}
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#181A20",
    padding: 24,
    justifyContent: 'center',
  },
  headerBox: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    width: 80,
    height: 80,
    marginBottom: 10,
    borderRadius: 20,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#fff",
    marginBottom: 8,
    letterSpacing: 1.1,
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 6,
    textAlign: 'center',
  },
  subtitle: {
    color: '#A0AEC0',
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  buttonContainer: {
    width: '100%',
    alignItems: 'center',
    gap: 18,
    marginBottom: 30,
  },
  moduleButton: {
    width: 240,
    backgroundColor: '#31344B',
    paddingVertical: 18,
    borderRadius: 14,
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3A86FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
    transitionDuration: '150ms',
  },
  moduleButtonPressed: {
    backgroundColor: '#4250a3',
    transform: [{ scale: 0.97 }],
  },
  moduleButtonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 1.1,
    textAlign: 'center',
    textTransform: 'uppercase',
  },
  // Removed unused infoBox, infoTitle, infoText styles
});
