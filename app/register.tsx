import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import React, { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { auth } from '../firebase.js';

type FormData = {
  name: string;
  email: string;
  phone: string;
  address: string;
  bloodGroup: string;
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
    confirmPassword: ''
  });

  const [otp, setOtp] = useState<string>('');
  const [generatedOtp, setGeneratedOtp] = useState<string>('');
  const [showOtpModal, setShowOtpModal] = useState<boolean>(false);
  const [isVerified, setIsVerified] = useState<boolean>(false);

  const router = useRouter();
  const bloodGroups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const generateOtp = (): string => {
    // Generate a 6-digit random number
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  const handleRegister = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.bloodGroup || !formData.password) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    // Firebase email/password registration
    try {
      await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      // Generate and send OTP (in a real app, you would send this to the user's email/phone)
      const otp = generateOtp();
      setGeneratedOtp(otp);
      setShowOtpModal(true);
      // For demo purposes, we'll show the OTP in an alert
      Alert.alert('OTP Sent', `Your OTP is ${otp} (This would be sent via SMS/Email in production)`);
    } catch (error: any) {
      Alert.alert('Registration Error', error.message || 'Failed to register.');
    }
  };

  const verifyOtp = () => {
    if (otp === generatedOtp) {
      setIsVerified(true);
      setShowOtpModal(false);
      Alert.alert('Success', 'Registration successful!');
      // Navigate to Profile and pass formData as params
      router.replace({
        pathname: '/(tabs)/Profile',
        params: { ...formData },
      } as any);
    } else {
      Alert.alert('Error', 'Invalid OTP. Please try again.');
    }
  };

  const resendOtp = () => {
    const newOtp = generateOtp();
    setGeneratedOtp(newOtp);
    Alert.alert('OTP Resent', `Your new OTP is ${newOtp} (This would be sent via SMS/Email in production)`);
  };

  const handleChange = (name: keyof FormData, value: string) => {
    setFormData({
      ...formData,
      [name]: value
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.container}>
        <Text style={styles.title}>Create Account</Text>
        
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

        <TouchableOpacity style={styles.button} onPress={handleRegister}>
          <Text style={styles.buttonText}>Register</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.replace('/login' as any)}>
          <Text style={styles.loginText}>
            Already have an account? <Text style={styles.loginLink}>Login</Text>
          </Text>
        </TouchableOpacity>

        {/* OTP Verification Modal */}
        <Modal
          visible={showOtpModal}
          transparent={true}
          animationType="slide"
          onRequestClose={() => setShowOtpModal(false)}
        >
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>OTP Verification</Text>
              <Text style={styles.modalText}>
                We've sent a 6-digit OTP to your email/phone. Please enter it below.
              </Text>
              
              <TextInput
                style={styles.otpInput}
                placeholder="Enter OTP"
                placeholderTextColor="#A0AEC0"
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                maxLength={6}
              />
              
              <TouchableOpacity style={styles.verifyButton} onPress={verifyOtp}>
                <Text style={styles.verifyButtonText}>Verify</Text>
              </TouchableOpacity>
              
              <TouchableOpacity onPress={resendOtp}>
                <Text style={styles.resendText}>
                  Didn't receive OTP? <Text style={styles.resendLink}>Resend</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#181A20',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 30,
    alignSelf: 'center',
  },
  input: {
    width: '100%',
    height: 48,
    backgroundColor: '#23263A',
    borderRadius: 10,
    paddingHorizontal: 16,
    color: '#fff',
    fontSize: 16,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#31344B',
  },
  pickerContainer: {
    width: '100%',
    marginBottom: 18,
  },
  pickerLabel: {
    color: '#A0AEC0',
    marginBottom: 8,
    fontSize: 14,
  },
  bloodGroupContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  bloodGroupButton: {
    width: '23%',
    padding: 10,
    marginBottom: 8,
    backgroundColor: '#23263A',
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#31344B',
  },
  selectedBloodGroup: {
    backgroundColor: '#3A86FF',
    borderColor: '#3A86FF',
  },
  bloodGroupText: {
    color: '#fff',
    fontSize: 16,
  },
  button: {
    width: '100%',
    backgroundColor: '#3A86FF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  loginText: {
    color: '#A0AEC0',
    marginTop: 16,
  },
  loginLink: {
    color: '#3A86FF',
    fontWeight: 'bold',
  },
  // OTP Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
  },
  modalContent: {
    width: '85%',
    backgroundColor: '#23263A',
    borderRadius: 15,
    padding: 25,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 15,
  },
  modalText: {
    color: '#A0AEC0',
    textAlign: 'center',
    marginBottom: 25,
    fontSize: 15,
  },
  otpInput: {
    width: '100%',
    height: 50,
    backgroundColor: '#181A20',
    borderRadius: 10,
    paddingHorizontal: 20,
    color: '#fff',
    fontSize: 18,
    marginBottom: 25,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#31344B',
  },
  verifyButton: {
    width: '100%',
    backgroundColor: '#3A86FF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 15,
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resendText: {
    color: '#A0AEC0',
    marginTop: 10,
  },
  resendLink: {
    color: '#3A86FF',
    fontWeight: 'bold',
  },
});