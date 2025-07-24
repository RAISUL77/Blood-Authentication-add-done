import { useRouter } from 'expo-router';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import React, { useState } from 'react';
import { Alert, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Switch } from 'react-native';
import { auth, db } from '../firebase.js';
import { ref, set } from 'firebase/database';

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
  const [showModal, setShowModal] = useState(true);
  const [registerType, setRegisterType] = useState<'user' | 'bloodbank' | null>(null);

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

  const [bloodBankData, setBloodBankData] = useState<BloodBankFormData>({
    bankName: '',
    licenseNumber: '',
    contactPerson: '',
    email: '',
    phone: '',
    address: '',
    password: '',
    confirmPassword: '',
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

  const handleRegisterBloodBank = async () => {
    const { bankName, licenseNumber, contactPerson, email, phone, address, password, confirmPassword } = bloodBankData;
    if (!bankName || !licenseNumber || !contactPerson || !email || !phone || !address || !password) {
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
        set(ref(db, `bloodbanks/${user.uid}`), {
          bankName,
          licenseNumber,
          contactPerson,
          email,
          phone,
          address,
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

  const handleBloodBankChange = (name: keyof BloodBankFormData, value: string) => {
    setBloodBankData({
      ...bloodBankData,
      [name]: value
    });
  };

  // Modal for selection
  if (showModal) {
    return (
      <Modal visible={true} transparent animationType="fade">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Register As</Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => {
                setRegisterType('user');
                setShowModal(false);
              }}
            >
              <Text style={styles.buttonText}>User</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.button}
              onPress={() => {
                setRegisterType('bloodbank');
                setShowModal(false);
              }}
            >
              <Text style={styles.buttonText}>Blood Bank</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    );
  }

  // User Registration Form
  if (registerType === 'user') {
    return (
      <ScrollView contentContainerStyle={styles.scrollContainer}>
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
    );
  }

  // Blood Bank Registration Form
  if (registerType === 'bloodbank') {
    return (
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.container}>
          <Text style={styles.title}>Blood Bank Registration</Text>
          <TextInput
            style={styles.input}
            placeholder="Bank Name*"
            placeholderTextColor="#A0AEC0"
            value={bloodBankData.bankName}
            onChangeText={(text) => handleBloodBankChange('bankName', text)}
          />
          <TextInput
            style={styles.input}
            placeholder="License Number*"
            placeholderTextColor="#A0AEC0"
            value={bloodBankData.licenseNumber}
            onChangeText={(text) => handleBloodBankChange('licenseNumber', text)}
          />
          <TextInput
            style={styles.input}
            placeholder="Contact Person*"
            placeholderTextColor="#A0AEC0"
            value={bloodBankData.contactPerson}
            onChangeText={(text) => handleBloodBankChange('contactPerson', text)}
          />
          <TextInput
            style={styles.input}
            placeholder="Email*"
            placeholderTextColor="#A0AEC0"
            value={bloodBankData.email}
            onChangeText={(text) => handleBloodBankChange('email', text)}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <TextInput
            style={styles.input}
            placeholder="Phone Number*"
            placeholderTextColor="#A0AEC0"
            value={bloodBankData.phone}
            onChangeText={(text) => handleBloodBankChange('phone', text)}
            keyboardType="phone-pad"
          />
          <TextInput
            style={styles.input}
            placeholder="Address*"
            placeholderTextColor="#A0AEC0"
            value={bloodBankData.address}
            onChangeText={(text) => handleBloodBankChange('address', text)}
          />
          <TextInput
            style={styles.input}
            placeholder="Password*"
            placeholderTextColor="#A0AEC0"
            value={bloodBankData.password}
            onChangeText={(text) => handleBloodBankChange('password', text)}
            secureTextEntry
          />
          <TextInput
            style={styles.input}
            placeholder="Confirm Password*"
            placeholderTextColor="#A0AEC0"
            value={bloodBankData.confirmPassword}
            onChangeText={(text) => handleBloodBankChange('confirmPassword', text)}
            secureTextEntry
          />
          <TouchableOpacity style={styles.button} onPress={handleRegisterBloodBank}>
            <Text style={styles.buttonText}>Register</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.replace('/login' as any)}>
            <Text style={styles.loginText}>
              Already have an account? <Text style={styles.loginLink}>Login</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return null;
}

export const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(49,52,75,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 24,
    color: '#31344B',
  },
  button: {
    backgroundColor: '#3A86FF',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    marginVertical: 8,
    alignItems: 'center',
    width: 200,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    backgroundColor: '#F7F8FA',
    paddingVertical: 32,
  },
  container: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 16,
    padding: 24,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#31344B',
    marginBottom: 24,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 16,
    color: '#31344B',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  pickerContainer: {
    marginBottom: 16,
  },
  pickerLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#31344B',
    marginBottom: 8,
  },
  bloodGroupContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
  },
  bloodGroupButton: {
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedBloodGroup: {
    backgroundColor: '#3A86FF',
  },
  bloodGroupText: {
    color: '#31344B',
    fontWeight: 'bold',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    justifyContent: 'space-between',
  },
  switchLabel: {
    fontSize: 16,
    color: '#31344B',
    fontWeight: 'bold',
  },
  loginText: {
    marginTop: 16,
    fontSize: 16,
    color: '#31344B',
    textAlign: 'center',
  },
  loginLink: {
    color: '#3A86FF',
    fontWeight: 'bold',
  },
});