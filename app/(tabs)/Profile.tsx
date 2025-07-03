
import { useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

export default function ProfileScreen() {
  // Get params from navigation
  const params = useLocalSearchParams();
  // Fallbacks for demo if not coming from registration
  const name = params.name || 'N/A';
  const email = params.email || 'N/A';
  const phone = params.phone || 'N/A';
  const address = params.address || 'N/A';
  const bloodGroup = params.bloodGroup || 'N/A';

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Profile</Text>
        <Text style={styles.subtitle}>Registration Details</Text>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Name:</Text>
          <View style={styles.infoValueColumn}>
            <Text style={styles.infoValue}>{name}</Text>
          </View>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Email:</Text>
          <View style={styles.infoValueColumn}>
            <Text style={styles.infoValue}>{email}</Text>
          </View>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Phone:</Text>
          <View style={styles.infoValueColumn}>
            <Text style={styles.infoValue}>{phone}</Text>
          </View>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Address:</Text>
          <View style={styles.infoValueColumn}>
            <Text style={styles.infoValue}>{address}</Text>
          </View>
        </View>
        <View style={styles.infoBox}>
          <Text style={styles.infoLabel}>Blood Group:</Text>
          <View style={styles.infoValueColumn}>
            <Text style={styles.infoValue}>{bloodGroup}</Text>
          </View>
        </View>
      </View>
    </View>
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
  card: {
    backgroundColor: '#23263A',
    borderRadius: 18,
    padding: 32,
    width: 320,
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
  },
  subtitle: {
    fontSize: 18,
    color: '#A0AEC0',
    marginBottom: 24,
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
  infoValueColumn: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-end',
  },
  infoLabel: {
    color: '#A0AEC0',
    fontSize: 16,
    fontWeight: '600',
  },
  infoValue: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
  infoDescription: {
    color: '#A0AEC0',
    fontSize: 13,
    fontStyle: 'italic',
    marginTop: 2,
    textAlign: 'right',
  },
});
