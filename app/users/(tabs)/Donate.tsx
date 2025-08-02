import { MaterialIcons } from "@expo/vector-icons";
import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Linking,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
// Firebase imports
import { auth, db } from "@/firebaseConfig";
import { get, onValue, ref, set, update } from "firebase/database";
// Adjust path to your firebase config

type BloodRequest = {
  id: string;
  name: string;
  location: string;
  bloodGroup: string;
  condition: string;
  contact: string;
  coordinates: string;
};

export default function Donate() {
  const [searchQuery, setSearchQuery] = useState("");
  const [userLocation, setUserLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>([]);
  const [filteredRequests, setFilteredRequests] = useState<BloodRequest[]>([]);
  const [locationPermission, setLocationPermission] = useState<boolean | null>(
    null
  );
  const [showDonate, setShowDonate] = useState<boolean>(false);
  // Fetch requests from Firebase
  useEffect(() => {
    const requestsRef = ref(db, "requests");
    const unsubscribe = onValue(requestsRef, (snapshot) => {
      const data = snapshot.val();
      const allRequests: BloodRequest[] = [];
      if (data) {
        Object.entries(data).forEach(([userId, userRequests]: any) => {
          if (userRequests) {
            Object.entries(userRequests).forEach(([id, value]: any) => {
              if (value.status.toLowerCase() === "pending") {
                allRequests.push({
                  id,
                  ...value,
                });
              }
            });
          }
        });
        setBloodRequests(allRequests);
        setFilteredRequests(allRequests);
      } else {
        setBloodRequests([]);
        setFilteredRequests([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const requestLocationPermission = async () => {
    setLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        setLocationPermission(true);
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } else {
        setLocationPermission(false);
        Alert.alert(
          "Permission Required",
          "Location permission is needed to show blood requests near you. You can enable it in settings.",
          [
            {
              text: "Cancel",
              style: "cancel",
            },
            {
              text: "Open Settings",
              onPress: () => Linking.openSettings(),
            },
          ]
        );
      }
    } catch (error) {
      console.error("Error getting location:", error);
      setLocationPermission(false);
      Alert.alert("Error", "Could not get your location. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    requestLocationPermission();
    const user = auth.currentUser;
    if (user) {
      get(ref(db, `users/${user.uid}`)).then((snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.val();
          setShowDonate(data.asDonor);
        } else {
          setShowDonate(false);
        }
      });
    } else {
      setShowDonate(false);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    let results = [...bloodRequests];
    if (searchQuery) {
      results = results.filter(
        (request) =>
          request.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
          request.bloodGroup
            .toLowerCase()
            .includes(searchQuery.toLowerCase()) ||
          request.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredRequests(results);
  }, [searchQuery, bloodRequests]);

  // Find the userId who owns a given requestId by searching the requests array
  const getUserIdByRequestId = (requestId: string): string | undefined => {
    const requestsRef = ref(db, "requests");
    let foundUserId: string | undefined = undefined;
    onValue(requestsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        Object.entries(data).forEach(([userId, userRequests]: any) => {
          if (userRequests && userRequests[requestId]) {
            foundUserId = userId;
          }
        });
      }
    });
    return foundUserId;
  };
  const handleAcceptRequest = async (requestId: string) => {
    const acceptorId = getUserIdByRequestId(requestId);
    if (!acceptorId) {
      Alert.alert("Error", "Request not found.");
      return;
    }
    try {
      const donorId = auth.currentUser?.uid;
      if (!donorId) {
        Alert.alert("Error", "User not authenticated.");
        return;
      }

      const requestRef = ref(db, `requests/${acceptorId}/${requestId}`);
      await update(requestRef, {
        status: "accepted",
        donorId: donorId,
      });
      await set(ref(db, `donates/${donorId}/`), {
        requestId,
      });
      Alert.alert("Success", "Request accepted successfully.");
      // Optionally navigate to a chat or details screen with the user
    } catch (error) {
      console.error("Error accepting request:", error);
      Alert.alert("Error", "Failed to accept the request.");
    }
  };
  const handleOpenMaps = (location: string, coordinates?: string) => {
    if (coordinates) {
      Linking.openURL(
        `https://www.google.com/maps/dir/?api=1&destination=${coordinates}&travelmode=driving`
      );
    } else {
      Linking.openURL(
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          location
        )}`
      );
    }
  };

  const handleOpenMapsWithCurrentLocation = async (location: string) => {
    let coordinates: string | undefined = undefined;

    try {
      const geocode = await Location.geocodeAsync(location);
      if (geocode && geocode.length > 0) {
        const { latitude, longitude } = geocode[0];
        coordinates = `${latitude},${longitude}`;
      }
    } catch (error) {
      console.error("Geocoding error:", error);
    }

    if (userLocation && coordinates) {
      Linking.openURL(
        `https://www.google.com/maps/dir/?api=1&origin=${userLocation.latitude},${userLocation.longitude}&destination=${coordinates}&travelmode=driving`
      );
    } else {
      Alert.alert(
        "Location unavailable",
        "No coordinates provided for destination."
      );
    }
  };

  const refreshLocation = async () => {
    await requestLocationPermission();
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.loadingContainer]}>
        <ActivityIndicator size="large" color="#d10000" />
        <Text style={styles.loadingText}>loading..</Text>
      </View>
    );
  }
  if(!showDonate){
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Donate</Text>
        <Text style={styles.loadingText}>
          You are not registered as a donor.
        </Text>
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
            <TouchableOpacity onPress={() => setSearchQuery("")}>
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
              <TouchableOpacity
                onPress={() => handleOpenMaps(item.location, item.coordinates)}
              >
                <Text style={[styles.detail, styles.location]}>
                  <MaterialIcons name="home" size={16} color="#3A86FF" />{" "}
                  {item.location}
                </Text>
              </TouchableOpacity>
              <Text style={styles.detail}>
                Blood Group: <Text style={styles.blood}>{item.bloodGroup}</Text>
              </Text>
              <Text style={styles.detail}>
                Urgency: <Text style={styles.urgency}>{item.condition}</Text>
              </Text>
              <Text style={styles.detail}>Contact: {item.contact}</Text>
              <View style={styles.buttonContainer}>
                <TouchableOpacity
                  style={styles.mapButton}
                  onPress={() => handleAcceptRequest(item.id)}
                >
                  <Text style={styles.callButtonText}>Accept</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.callButton}
                  onPress={() =>
                    handleOpenMapsWithCurrentLocation(item.location)
                  }
                >
                  <Text style={styles.mapButtonText}>
                    <MaterialIcons name="directions" size={16} color="#fff" />{" "}
                    Directions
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
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingTop: 32,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#d10000",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#d10000",
    marginBottom: 16,
    textAlign: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 16,
    height: 48,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: "#333",
  },
  permissionContainer: {
    backgroundColor: "#FFF5F5",
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    alignItems: "center",
  },
  permissionText: {
    color: "#d10000",
    fontSize: 15,
    marginBottom: 8,
    textAlign: "center",
  },
  permissionButton: {
    backgroundColor: "#d10000",
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  permissionButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
  },
  locationText: {
    color: "#3A86FF",
    fontSize: 15,
    marginBottom: 8,
    textAlign: "center",
  },
  noResultsContainer: {
    alignItems: "center",
    marginTop: 32,
  },
  noResultsText: {
    fontSize: 16,
    color: "#A0AEC0",
    marginBottom: 8,
  },
  clearSearchText: {
    color: "#3A86FF",
    fontSize: 15,
    textDecorationLine: "underline",
  },
  card: {
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  name: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#d10000",
    marginBottom: 4,
  },
  detail: {
    fontSize: 15,
    color: "#333",
    marginBottom: 2,
  },
  location: {
    color: "#3A86FF",
    textDecorationLine: "underline",
  },
  blood: {
    fontWeight: "bold",
    color: "#d10000",
  },
  urgency: {
    fontWeight: "bold",
    color: "#FF006E",
  },
  buttonContainer: {
    flexDirection: "row",
    marginTop: 12,
    justifyContent: "space-between",
  },
  callButton: {
    backgroundColor: "#d10000",
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  callButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
    marginLeft: 4,
  },
  mapButton: {
    backgroundColor: "#3A86FF",
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
  },
  mapButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 15,
    marginLeft: 4,
  },
});
