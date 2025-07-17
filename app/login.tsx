


import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '@/firebase';
import {  ref, get } from 'firebase/database';

export const options = {
  headerTitle: 'Login',
  headerTitleAlign: 'center',
};
export default function Login() {
  const [identifier, setIdentifier] = useState(''); // Can be email or phone
  const [password, setPassword] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const router = useRouter();

  const handleLogin = () => {
    if (!identifier || !password) {
      Alert.alert('Error', 'Please enter both email/phone and password.');
      return;
    }

    // Basic validation
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    // Try to login with Firebase Auth
    signInWithEmailAndPassword(auth, identifier, password)
      .then((userCredential) => {
        const user = userCredential.user;
        get(ref(db, `users/${user.uid}`)).then((snapshot) => {
          if (snapshot.exists()) {
            router.replace('/users/(tabs)' as any);
          } else {
            get(ref(db, `bloodBank/${user.uid}`)).then((bankSnap) => {
              if (bankSnap.exists()) {
                router.replace('/bloodBank/(tabs)' as any);
              } else {
                Alert.alert('Error', 'User type not found.');
                auth.signOut();
              }
            });
          }
        });
      })
      .catch((error) => {
        let message = 'Login failed. Please check your credentials.';
        if (error.code === 'auth/user-not-found') {
          message = 'No user found with this email or phone.';
        } else if (error.code === 'auth/wrong-password') {
          message = 'Incorrect password.';
        }
        Alert.alert('Error', message);
      });
  };

  const handleForgotPassword = () => {
    if (!identifier) {
      Alert.alert('Error', 'Please enter your email or phone number');
      return;
    }

    // In a real app, you would send a reset link/OTP
    Alert.alert('Reset Sent', `Password reset instructions will be sent to ${identifier}`);
    setShowForgotPassword(false);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: '#181A20' }}
      contentContainerStyle={{ flexGrow: 1, minHeight: '100%' }}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.container}>
        <Text style={styles.title}>Login to Blood</Text>

        {!showForgotPassword ? (
          <>
            <TextInput
              style={styles.input}
              placeholder="Phone number or email"
              placeholderTextColor="#A0AEC0"
              value={identifier}
              onChangeText={setIdentifier}
              keyboardType="default"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#A0AEC0"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity style={styles.button} onPress={handleLogin}>
              <Text style={styles.buttonText}>Login</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.button1}
              onPress={() => setShowForgotPassword(true)}
            >
              <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <Text style={styles.forgotPasswordTitle}>Reset Password</Text>
            <Text style={styles.forgotPasswordSubtitle}>
              Enter your email or phone number to receive reset instructions
            </Text>

            <View style={{ width: '100%', marginBottom: 8 }}>
              
              <TextInput
                style={styles.input}
                placeholder="Phone number or email"
                placeholderTextColor="#A0AEC0"
                value={identifier}
                onChangeText={setIdentifier}
                keyboardType="default"
                autoCapitalize="none"
              />
            </View>

            <TouchableOpacity style={styles.button} onPress={handleForgotPassword}>
              <Text style={styles.buttonText}>Send Reset Link</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.backButton}
              onPress={() => setShowForgotPassword(false)}
            >
              <Text style={styles.backButtonText}>Back to Login</Text>
            </TouchableOpacity>
          </>
        )}

        {!showForgotPassword && (
          <TouchableOpacity onPress={() => router.push('/register' as any)}>
            <Text style={styles.registerText}>
              Do not have an account? <Text style={styles.registerLink}>Register</Text>
            </Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#181A20',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 36,
    letterSpacing: 1.2,
    alignSelf: 'center',
    textAlign: 'center',
    paddingHorizontal: 0,
  },
  input: {
    width: 280,
    height: 48,
    backgroundColor: '#23263A',
    borderRadius: 10,
    paddingHorizontal: 16,
    color: '#fff',
    fontSize: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#31344B',
    alignSelf: 'center',
  },
  button: {
    width: 280,
    backgroundColor: '#3A86FF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    shadowColor: '#3A86FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1.1,
  },
  registerText: {
  color: '#A0AEC0',
  marginTop: 20,
},
  registerLink: {
    color: '#3A86FF',
    fontWeight: 'bold',
  },
  forgotPasswordButton: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: 'white',
    fontSize: 14,
  },
  forgotPasswordTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    alignSelf: 'center',
  },
  forgotPasswordSubtitle: {
    color: '#A0AEC0',
    textAlign: 'center',
    marginBottom: 30,
    fontSize: 14,
  },
  backButton: {
    marginTop: 20,
  },
  backButtonText: {
    color: '#A0AEC0',
    fontSize: 14,
  },
  button1: {
    width: 280,
    //backgroundColor: 'white',
    //paddingVertical: 14,
    //borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    //shadowColor: 'white',
    //shadowOffset: { width: 0, height: 4 },
    //shadowOpacity: 0.3,
    //shadowRadius: 6,
    elevation: 4,
  }
});
