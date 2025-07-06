import { useRouter } from 'expo-router';
import React, { useRef, useState } from 'react';
import { Alert, Keyboard, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function OTP() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [resendTimer, setResendTimer] = useState(30);
  const inputs = useRef<Array<TextInput | null>>([]);
  const router = useRouter();

  // Handle OTP input
  const handleChange = (text: string, idx: number) => {
    if (!/^[0-9]?$/.test(text)) return;
    const newOtp = [...otp];
    newOtp[idx] = text;
    setOtp(newOtp);
    if (text && idx < 5) {
      inputs.current[idx + 1]?.focus();
    }
    if (!text && idx > 0) {
      inputs.current[idx - 1]?.focus();
    }
  };

  // Handle submit
  const handleSubmit = () => {
    if (otp.join('').length !== 6) {
      Alert.alert('Error', 'Please enter the 6-digit OTP.');
      return;
    }
    // Here you would verify the OTP with your backend
    Alert.alert('Success', 'OTP verified!');
    router.replace('/(tabs)/Home' as any);
  };

  // Generate a random 6-digit OTP between 100000 and 999999
  const generateOtp = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
  };

  // Handle resend
  const handleResend = () => {
    setResendTimer(30);
    const newOtp = generateOtp();
    // Here you would send 'newOtp' to the user via SMS/email
    Alert.alert('OTP Sent', `A new OTP has been sent: ${newOtp}`); // For demo only, remove OTP from alert in production
  };

  // Timer effect
  React.useEffect(() => {
    if (resendTimer === 0) return;
    const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendTimer]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter OTP</Text>
      <Text style={styles.subtitle}>A 6-digit code has been sent to your phone/email.</Text>

      {/* Phone/Email input for reset password, aligned and labeled */}
      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Phone or Email</Text>
        <TextInput
          style={styles.input}
          placeholder="Phone number or email"
          placeholderTextColor="#A0AEC0"
          keyboardType="default"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <View style={styles.otpContainer}>
        {otp.map((digit, idx) => (
          <TextInput
            key={idx}
            ref={ref => {
              inputs.current[idx] = ref;
            }}
            style={styles.otpInput}
            keyboardType="number-pad"
            maxLength={1}
            value={digit}
            onChangeText={text => handleChange(text, idx)}
            onFocus={() => {
              const newOtp = [...otp];
              newOtp[idx] = '';
              setOtp(newOtp);
            }}
            returnKeyType={idx === 5 ? 'done' : 'next'}
            onSubmitEditing={() => {
              if (idx === 5) Keyboard.dismiss();
            }}
          />
        ))}
      </View>
      <TouchableOpacity style={styles.button} onPress={handleSubmit}>
        <Text style={styles.buttonText}>Verify</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.resendButton, resendTimer > 0 && { opacity: 0.5 }]}
        onPress={handleResend}
        disabled={resendTimer > 0}
      >
        <Text style={styles.resendText}>
          {resendTimer > 0 ? `Resend OTP in ${resendTimer}s` : 'Resend OTP'}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/login' as any)}>
        <Text style={styles.backButtonText}>Back to Login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181A20',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    letterSpacing: 1.1,
  },
  subtitle: {
    color: '#A0AEC0',
    fontSize: 15,
    marginBottom: 30,
    textAlign: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 30,
    gap: 10,
  },
  otpInput: {
    width: 48,
    height: 56,
    backgroundColor: '#23263A',
    borderRadius: 10,
    color: '#fff',
    fontSize: 24,
    textAlign: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: '#3A86FF',
    fontWeight: 'bold',
  },
  inputContainer: {
    width: '100%',
    marginBottom: 18,
  },
  inputLabel: {
    color: '#A0AEC0',
    marginBottom: 6,
    fontSize: 15,
    marginLeft: 4,
  },
  input: {
    width: '100%',
    height: 48,
    backgroundColor: '#23263A',
    borderRadius: 10,
    paddingHorizontal: 16,
    color: '#fff',
    fontSize: 16,
    marginBottom: 0,
    borderWidth: 1,
    borderColor: '#31344B',
  },
  button: {
    width: '100%',
    backgroundColor: '#3A86FF',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 18,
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
  resendButton: {
    marginBottom: 18,
  },
  resendText: {
    color: '#3A86FF',
    fontWeight: 'bold',
    fontSize: 15,
    textAlign: 'center',
  },
  backButton: {
    marginTop: 10,
  },
  backButtonText: {
    color: '#A0AEC0',
    fontSize: 14,
    textAlign: 'center',
  },
});
