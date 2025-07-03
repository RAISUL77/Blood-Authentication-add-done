import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Linking, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

type BloodRequest = {
  id: string;
  name: string;
  location: string;
  bloodGroup: string;
  urgency: string;
  phone: string;
  coordinates: string;
  distance?: number;
};

const bloodRequests: BloodRequest[] = [
  {
    id: '1',
    name: 'John Doe',
    location: 'Rajshahi Medical,Rajshahi',
    bloodGroup: 'A+',
    urgency: 'High',
    phone: '01714571261',
    coordinates: 'Rajshahi Madical,Rajshahi' // Rajshahi coordinates
  },
  {
    id: '2',
    name: 'Priya Sharma',
    location: 'Dhaka Medical College, Dhaka',
    bloodGroup: 'O-',
    urgency: 'Medium',
    phone: '+01537700522',
    coordinates: 'Dhaka Medical College, Dhaka' // Dhaka coordinates
  },
  {
    id: '3',
    name: 'Rahul Kumar',
    location: 'Chittagong Medical College, Chittagong',
    bloodGroup: 'B+',
    urgency: 'Critical',
    phone: '01812345678',
    coordinates: 'Chittagong Medical College, Chittagong' // Chittagong coordinates
  },
];

const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
  const R = 6371; // Earth radius in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in km
};

const deg2rad = (deg: number) => deg * (Math.PI/180);

export default function Blood() {
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState<{latitude: number, longitude: number} | null>(null);
  const [loading, setLoading] = useState(true);
  const [filteredRequests, setFilteredRequests] = useState<BloodRequest[]>([]);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(null);

  const requestLocationPermission = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status === 'granted') {
        setLocationPermission(true);
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude
        });
      } else {
        setLocationPermission(false);
        Alert.alert(
          'Permission Required',
          'Location permission is needed to show blood requests near you. You can enable it in settings.',
          [
            {
              text: 'Cancel',
              style: 'cancel'
            },
            {
              text: 'Open Settings',
              onPress: () => Linking.openSettings()
            }
          ]
        );
      }
    } catch (error) {
      console.error('Error getting location:', error);
      setLocationPermission(false);
      Alert.alert('Error', 'Could not get your location. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    requestLocationPermission();
  }, []);

  useEffect(() => {
    let results = [...bloodRequests];
    
    // Calculate distances if we have user location
    if (userLocation) {
      results = results.map(request => {
        try {
          const [lat, lon] = request.coordinates.split(',').map(Number);
          const distance = calculateDistance(
            userLocation.latitude,
            userLocation.longitude,
            lat,
            lon
          );
          return { ...request, distance };
        } catch (error) {
          console.error('Error calculating distance:', error);
          return request;
        }
      });
    }

    // Filter by search query
    if (searchQuery) {
      results = results.filter(request => 
        request.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.bloodGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
        request.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort by distance if available
    if (userLocation) {
      results.sort((a, b) => (a.distance || Infinity) - (b.distance || Infinity));
    }

    setFilteredRequests(results);
  }, [searchQuery, userLocation]);

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleOpenMaps = (location: string, coordinates?: string) => {
    if (coordinates) {
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${coordinates}&travelmode=driving`);
    } else {
      Linking.openURL(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`);
    }
  };

  const handleOpenMapsWithCurrentLocation = (coordinates: string) => {
    if (userLocation) {
      Linking.openURL(`https://www.google.com/maps/dir/?api=1&origin=${userLocation.latitude},${userLocation.longitude}&destination=${coordinates}&travelmode=driving`);
    } else {
      handleOpenMaps('', coordinates);
    }
  };

  const refreshLocation = async () => {
    await requestLocationPermission();
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#d10000" />
        <Text style={styles.loadingText}>location...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Blood Requests</Text>
      
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={24} color="#A0AEC0" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by hospital, blood group or name..."
          placeholderTextColor="#A0AEC0"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {!locationPermission && (
        <View style={styles.permissionContainer}>
          <Text style={styles.permissionText}>
            Location permission is needed to show requests near you
          </Text>
          <TouchableOpacity 
            style={styles.permissionButton}
            onPress={refreshLocation}
          >
            <Text style={styles.permissionButtonText}>Enable Location</Text>
          </TouchableOpacity>
        </View>
      )}

      {userLocation && (
        <Text style={styles.locationText}>
          Showing requests near your location
        </Text>
      )}

      {filteredRequests.length === 0 ? (
        <View style={styles.noResultsContainer}>
          <Text style={styles.noResultsText}>No blood requests found</Text>
          {searchQuery && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Text style={styles.clearSearchText}>Clear search</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredRequests}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.name}>{item.name}</Text>
              
              <TouchableOpacity onPress={() => handleOpenMaps(item.location, item.coordinates)}>
                <Text style={[styles.detail, styles.location]}>
                  <MaterialIcons name="home" size={16} color="#3A86FF" /> {item.location}
                </Text>
              </TouchableOpacity>
              
              <Text style={styles.detail}>
                Blood Group: <Text style={styles.blood}>{item.bloodGroup}</Text>
              </Text>
              
              <Text style={styles.detail}>
                Urgency: <Text style={styles.urgency}>{item.urgency}</Text>
              </Text>
            
              <Text style={styles.detail}>Contact: {item.phone}</Text>
              
              <View style={styles.buttonContainer}>
                <TouchableOpacity 
                  style={styles.callButton} 
                  onPress={() => handleCall(item.phone)}
                >
                  <Text style={styles.callButtonText}>
                    <MaterialIcons name="call" size={16} color="#fff" /> Call
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity 
                  style={styles.mapButton}
                  onPress={() => handleOpenMapsWithCurrentLocation(item.coordinates)}
                >
                  <Text style={styles.mapButtonText}>
                    <MaterialIcons name="directions" size={16} color="#fff" />Distance
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}




const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#181A20',
    paddingTop: 20,
    paddingHorizontal: 15,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 15,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#fff',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#23263A',
    borderRadius: 10,
    paddingHorizontal: 15,
    marginBottom: 15,
  },
  searchInput: {
    flex: 1,
    height: 50,
    color: '#fff',
    fontSize: 16,
    paddingLeft: 10,
  },
  permissionContainer: {
    backgroundColor: '#23263A',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    alignItems: 'center',
  },
  permissionText: {
    color: '#A0AEC0',
    marginBottom: 10,
    textAlign: 'center',
  },
  permissionButton: {
    backgroundColor: '#3A86FF',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  permissionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  locationText: {
    color: '#A0AEC0',
    marginBottom: 10,
    fontSize: 14,
  },
  card: {
    backgroundColor: '#23263A',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    borderLeftWidth: 4,
    borderLeftColor: '#d10000',
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#fff',
  },
  detail: {
    fontSize: 15,
    marginBottom: 6,
    color: '#A0AEC0',
  },
  location: {
    marginBottom: 10,
    color: 'white',
  },
  blood: {
    color: '#d10000',
    fontWeight: 'bold',
    fontSize: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  urgency: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    paddingHorizontal: 6,
    borderRadius: 4,
    backgroundColor: '#ff8c00',
  },
  distance: {
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
  },
  callButton: {
    backgroundColor: '#d10000',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    flex: 1,
    marginRight: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapButton: {
    backgroundColor: '#3A86FF',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    flex: 1,
    marginLeft: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  callButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 5,
  },
  mapButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
    marginLeft: 5,
  },
  noResultsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  noResultsText: {
    color: '#A0AEC0',
    fontSize: 18,
    marginBottom: 10,
  },
  clearSearchText: {
    color: '#3A86FF',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
});