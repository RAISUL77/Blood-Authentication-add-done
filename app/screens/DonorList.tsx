import { db } from '@/firebaseConfig';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { get, ref } from 'firebase/database';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';


const DonorList = () => {
  const [donors, setDonors] = useState<Donor[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchAddress, setSearchAddress] = useState('');
  const [searchBloodGroup, setSearchBloodGroup] = useState('');
  const [filteredDonors, setFilteredDonors] = useState<Donor[]>([]);
  type Donor = {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    bloodGroup: string;
    lastDonate?: string;
  };
  useEffect(() => {
    fetchDonors();
  }, []);

  useEffect(() => {
    filterDonors();
  }, [searchAddress, searchBloodGroup, donors]);

  const fetchDonors = async () => {
  try {
    setLoading(true);
    const donorsRef = ref(db, 'users');
    const snapshot = await get(donorsRef);

    const donorsList: Donor[] = [];
    snapshot.forEach((childSnapshot) => {
      const donorData = childSnapshot.val();
      // Check if asDonor is explicitly true
      if (donorData.asDonor === true) {
        donorsList.push({
          id: childSnapshot.key,
          ...donorData
        });
      }
    });
    
    setDonors(donorsList);
    setFilteredDonors(donorsList);
  } catch (error) {
    console.error("Error fetching donors:", error);
    Alert.alert("Error", "Failed to fetch donor list");
  } finally {
    setLoading(false);
  }
};

  const filterDonors = () => {
    let result = [...donors];
    
    if (searchBloodGroup) {
      result = result.filter(donor  => 
        donor.bloodGroup?.toLowerCase() === searchBloodGroup.toLowerCase()
      );
    }
    
    if (searchAddress) {
      result = result.filter(donor => 
        donor.address?.toLowerCase().includes(searchAddress.toLowerCase())
      );
    }
    
    setFilteredDonors(result);
  };

  const handleCallDonor = (phone: string) => {
    // Implement phone call functionality
    Linking.openURL(`tel:${phone}`);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#FF5252" />
      </View>
    );
  }
  const formatDate = (dateString?: string): string => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Invalid date";
  }
};
  return (
    <View style={styles.container}>
      {/* Search Section */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <MaterialIcons name="search" size={20} color="#6B7280" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by address..."
            placeholderTextColor="#6B7280"
            value={searchAddress}
            onChangeText={setSearchAddress}
          />
        </View>
        
        <View style={styles.bloodGroupFilter}>
          <Text style={styles.filterLabel}>Filter by Blood Group:</Text>
          <View style={styles.bloodGroupButtons}>
            {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map(group => (
              <TouchableOpacity
                key={group}
                style={[
                  styles.bloodGroupButton,
                  searchBloodGroup === group && styles.selectedBloodGroupButton
                ]}
                onPress={() => setSearchBloodGroup(searchBloodGroup === group ? '' : group)}
              >
                <Text style={[
                  styles.bloodGroupText,
                  searchBloodGroup === group && styles.selectedBloodGroupText
                ]}>
                  {group}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Donor List */}
      <FlatList
        data={filteredDonors}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="people-outline" size={48} color="#6B7280" />
            <Text style={styles.emptyText}>No donors found</Text>
            {donors.length > 0 && (
              <Text style={styles.emptySubtext}>Try adjusting your search filters</Text>
            )}
          </View>
        }
        renderItem={({ item }: { item: Donor }) => (
          <View style={styles.donorCard}>
            <View style={styles.donorHeader}>
              <Text style={styles.donorName}>{item.name}</Text>
              <View style={[styles.bloodBadge, { backgroundColor: getBloodColor(item.bloodGroup) }]}>
                <Text style={styles.bloodText}>{item.bloodGroup}</Text>
              </View>
            </View>
            
            <View style={styles.donorDetail}>
              <MaterialIcons name="location-on" size={18} color="#3B82F6" />
              <Text style={styles.donorAddress}>{item.address}</Text>
            </View>
            
            <View style={styles.donorDetail}>
              <MaterialIcons name="phone" size={18} color="#10B981" />
              <Text style={styles.donorPhone}>{item.phone}</Text>
            </View>
            <View style={styles.donorDetail}>
              <MaterialCommunityIcons name="blood-bag" size={18} color="#ec5526ff" />
              <Text style={styles.donorPhone}>{item.lastDonate
                    ? formatDate(item.lastDonate)
                    : "Never donated"}</Text>
            </View>
            
            <TouchableOpacity 
              style={styles.callButton}
              onPress={() => handleCallDonor(item.phone)}
            >
              <MaterialIcons name="call" size={18} color="#FFFFFF" />
              <Text style={styles.callButtonText}>Call Donor</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
};

const getBloodColor = (bloodGroup: string) => {
  const colors: { [key: string]: string } = {
    'A+': '#EF4444',
    'A-': '#F97316',
    'B+': '#10B981',
    'B-': '#3B82F6',
    'AB+': '#8B5CF6',
    'AB-': '#EC4899',
    'O+': '#F59E0B',
    'O-': '#64748B',
  };
  return colors[bloodGroup] || '#6B7280';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#121212',
  },
  searchContainer: {
    marginBottom: 20,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1F2937',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    color: '#FFFFFF',
    marginLeft: 10,
    fontSize: 16,
  },
  bloodGroupFilter: {
    marginBottom: 10,
  },
  filterLabel: {
    color: '#E5E7EB',
    fontSize: 14,
    marginBottom: 8,
  },
  bloodGroupButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  bloodGroupButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: '#1F2937',
    borderWidth: 1,
    borderColor: '#374151',
  },
  selectedBloodGroupButton: {
    backgroundColor: '#D32F2F',
    borderColor: '#FF5252',
  },
  bloodGroupText: {
    color: '#E5E7EB',
    fontSize: 14,
  },
  selectedBloodGroupText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  listContainer: {
    paddingBottom: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    color: '#9CA3AF',
    fontSize: 18,
    marginTop: 16,
  },
  emptySubtext: {
    color: '#6B7280',
    fontSize: 14,
    marginTop: 8,
  },
  donorCard: {
    backgroundColor: '#1F2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  donorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  donorName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
  },
  bloodBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  bloodText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 14,
  },
  donorDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  donorAddress: {
    color: '#E5E7EB',
    fontSize: 14,
    marginLeft: 8,
    flex: 1,
  },
  donorPhone: {
    color: '#E5E7EB',
    fontSize: 14,
    marginLeft: 8,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10B981',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  callButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default DonorList;