import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { ref, set } from 'firebase/database';
import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth, db } from '../firebaseConfig.js';

type FormData = {
  name: string;
  email: string;
  phone: string;
  address: string;
  bloodGroup: string;
  password: string;
  confirmPassword: string;
  asDonor: boolean;
};

type BloodBankFormData = {
  bankName: string;
  licenseNumber: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  password: string;
  confirmPassword: string;
};

type BloodGroup = 'A+' | 'A-' | 'B+' | 'B-' | 'AB+' | 'AB-' | 'O+' | 'O-';

export default function Register() {

  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    address: '',
    bloodGroup: '',
    password: '',
    confirmPassword: '',
    asDonor: false,
  });


  const router = useRouter();
  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // Registration handlers
  const handleRegisterUser = async () => {
    const { name, email, phone, address, bloodGroup, password, confirmPassword, asDonor } = formData;
    if (!name || !email || !phone || !bloodGroup || !password) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await Promise.all([
        sendEmailVerification(user),
        set(ref(db, `users/${user.uid}`), {
          name,
          email,
          phone,
          address,
          bloodGroup,
          asDonor,
          uid: user.uid
        })
      ]);
      Alert.alert(
        'Registration Successful',
        'A verification email has been sent. Please verify your email before logging in.'
      );
      router.replace('/login' as any);
    } catch (error: any) {
      Alert.alert('Registration Error', error.message || 'Failed to register.');
    }
  };

  // Form change handlers
  const handleChange = (name: keyof FormData, value: string | boolean) => {
    setFormData({
      ...formData,
      [name]: value
    });
  };


    return (
      <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    style={{ flex: 1 }}
  >
    <ScrollView 
      contentContainerStyle={styles.scrollContainer}
      keyboardShouldPersistTaps="handled"
    >
        <View style={styles.container}>
          <Text style={styles.title}>User Registration</Text>
          <TextInput
            style={styles.input}
            placeholder="Full Name*"
            placeholderTextColor="#A0AEC0"
            value={formData.name}
            onChangeText={(text) => handleChange('name', text)}
          />
          <TextInput
            style={styles.input}
            placeholder="Email*"
            placeholderTextColor="#A0AEC0"
            value={formData.email}
            onChangeText={(text) => handleChange('email', text)}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number*"
            placeholderTextColor="#A0AEC0"
            value={formData.phone}
            onChangeText={(text) => handleChange('phone', text)}
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Address"
            placeholderTextColor="#A0AEC0"
            value={formData.address}
            onChangeText={(text) => handleChange('address', text)}
          />
          <View style={styles.pickerContainer}>
            <Text style={styles.pickerLabel}>Blood Group*</Text>
            <View style={styles.bloodGroupContainer}>
              {bloodGroups.map(group => (
                <TouchableOpacity
                  key={group}
                  style={[
                    styles.bloodGroupButton,
                    formData.bloodGroup === group && styles.selectedBloodGroup
                  ]}
                  onPress={() => handleChange('bloodGroup', group)}
                >
                  <Text style={styles.bloodGroupText}>{group}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Register as Donor</Text>
            <Switch
              value={formData.asDonor}
              onValueChange={(value) => handleChange('asDonor', value)}
              trackColor={{ false: "#31344B", true: "#3A86FF" }}
              thumbColor="#fff"
            />
          </View>
          <TextInput
            style={styles.input}
            placeholder="Password*"
            placeholderTextColor="#A0AEC0"
            value={formData.password}
            onChangeText={(text) => handleChange('password', text)}
            secureTextEntry
          />
          <TextInput
            style={styles.input}
            placeholder="Confirm Password*"
            placeholderTextColor="#A0AEC0"
            value={formData.confirmPassword}
            onChangeText={(text) => handleChange('confirmPassword', text)}
            secureTextEntry
          />
          <TouchableOpacity style={styles.button} onPress={handleRegisterUser}>
            <Text style={styles.buttonText}>Register</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.replace('/login' as any)}>
            <Text style={styles.loginText}>
              Already have an account? <Text style={styles.loginLink}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#0A0F24',
  },
  container: {
    flex: 1,
    backgroundColor: '#0A0F24',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 48,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#9CA3AF',
    textAlign: 'center',
    marginBottom: 32,
  },
  input: {
    width: '100%',
    height: 56,
    backgroundColor: '#1F2937',
    borderRadius: 12,
    paddingHorizontal: 16,
    color: '#FFFFFF',
    fontSize: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  pickerContainer: {
    marginBottom: 24,
  },
  pickerLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#E5E7EB',
    marginBottom: 12,
  },
  bloodGroupContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  bloodGroupButton: {
    width: '22%',
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  selectedBloodGroup: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  bloodGroupText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
    paddingVertical: 8,
  },
  switchLabel: {
    fontSize: 16,
    color: '#E5E7EB',
    fontWeight: '500',
  },
  button: {
    width: '100%',
    backgroundColor: '#DC2626',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    marginBottom: 24,
    shadowColor: '#DC2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  loginText: {
    color: '#9CA3AF',
    textAlign: 'center',
    fontSize: 14,
  },
  loginLink: {
    color: '#DC2626',
    fontWeight: '600',
  },
});