import { db } from '@/firebaseConfig';
import { getAuth } from 'firebase/auth';
import { onValue, ref, update } from 'firebase/database';
import { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';

const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function ProfileScreen() {
  const [userData, setUserData] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState<any>({});

  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (user) {
      const userRef = ref(db, `users/${user.uid}`);
      const unsubscribe = onValue(userRef, (snapshot) => {
        const data = snapshot.val();
        setUserData(data);
        setFormData(data); // preload form with user data
      });
      
      return () => unsubscribe();
    }
  }, []);

  const handleChange = (field: string, value: any) => {
    setFormData((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) return;

    const userRef = ref(db, `users/${user.uid}`);
    await update(userRef, formData);
    setEditMode(false);
  };

  if (!userData) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Profile</Text>
        

        {editMode ? (
            <>
              <View style={styles.infoBox}>
                <Text style={styles.pickerLabel}>Full Name</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                placeholderTextColor="#A0AEC0"
                value={formData.name}
                onChangeText={(text) => handleChange('name', text)}
              />

              <View style={styles.infoBox}>
                <Text style={styles.pickerLabel}>Email</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#A0AEC0"
                value={formData.email}
                onChangeText={(text) => handleChange('email', text)}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <View style={styles.infoBox}>
                <Text style={styles.pickerLabel}>Phone Number</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Phone Number"
                placeholderTextColor="#A0AEC0"
                value={formData.phone}
                onChangeText={(text) => handleChange('phone', text)}
                keyboardType="phone-pad"
              />

              <View style={styles.infoBox}>
                <Text style={styles.pickerLabel}>Address</Text>
              </View>
              <TextInput
                style={styles.input}
                placeholder="Address"
                placeholderTextColor="#A0AEC0"
                value={formData.address}
                onChangeText={(text) => handleChange('address', text)}
              />

              <View style={styles.infoBox}>
                <Text style={styles.pickerLabel}>Blood Group</Text>
              </View>
              <View style={styles.bloodGroupContainer}>
                {bloodGroups.map((group) => (
                  <TouchableOpacity
                    key={group}
                    style={[
                      styles.bloodGroupButton,
                      formData.bloodGroup === group && styles.selectedBloodGroup,
                    ]}
                    onPress={() => handleChange('bloodGroup', group)}
                  >
                    <Text style={styles.bloodGroupText}>{group}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Register as Donor</Text>
                <Switch
                  value={formData.asDonor}
                  onValueChange={(value) => handleChange('asDonor', value)}
                  trackColor={{ false: '#31344B', true: '#3A86FF' }}
                  thumbColor="#fff"
                />
              </View>

              <TouchableOpacity style={styles.button} onPress={handleSave}>
                <Text style={styles.buttonText}>Save</Text>
              </TouchableOpacity>
            </>
        ) : (
          <>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Name:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{userData.name}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Email:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{userData.email}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Phone:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{userData.phone}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Address:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{userData.address}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Blood Group:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{userData.bloodGroup}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={[styles.button, { marginBottom: 16 }]}
              onPress={() => setEditMode((prev) => !prev)}
            >
              <Text style={styles.buttonText}>{editMode ? 'Cancel' : 'Edit'}</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#181A20',
    padding: 24,
  },
  card: {
    backgroundColor: '#23263A',
    borderRadius: 18,
    padding: 32,
    width: '100%',
    maxWidth: 360,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    letterSpacing: 1.1,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    color: '#A0AEC0',
    marginBottom: 24,
    textAlign: 'center',
  },
  infoBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
    marginBottom: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#31344B',
  },
  infoLabel: {
    color: '#A0AEC0',
    fontSize: 16,
    fontWeight: '600',
  },
  infoValueColumn: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  infoValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'right',
  },
  infoDescription: {
    color: '#A0AEC0',
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 2,
    textAlign: 'right',
  },
  input: {
    backgroundColor: '#2D3142',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    marginBottom: 12,
    width: '100%',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#3A86FF',
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 12,
    marginTop: 12,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
  pickerContainer: {
    marginBottom: 12,
    width: '100%',
  },
  pickerLabel: {
    color: '#A0AEC0',
    marginBottom: 6,
    fontSize: 16,
    fontWeight: '600',
  },
  bloodGroupContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bloodGroupButton: {
    backgroundColor: '#2D3142',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginRight: 8,
    marginBottom: 8,
  },
  selectedBloodGroup: {
    backgroundColor: '#3A86FF',
  },
  bloodGroupText: {
    color: '#fff',
    fontSize: 14,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
    marginVertical: 12,
  },
  switchLabel: {
    color: '#A0AEC0',
    fontSize: 16,
  },
});
