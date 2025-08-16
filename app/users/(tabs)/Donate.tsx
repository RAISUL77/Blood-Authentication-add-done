import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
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
import { useRouter } from "expo-router";

import { auth, db } from "@/firebaseConfig";
import { format } from "date-fns/format";
import { get, onValue, ref, update } from "firebase/database";
// Adjust path to your firebase config

type BloodRequest = {
  id: string;
  name: string;
  location: string;
  bloodGroup: string;
  condition: string;
  contact: string;
  coordinates: string;
  lastRequiredDate: string | null;
};
// Helper function for blood group colors
const getBloodGroupColor = (bloodGroup: string) => {
  const colors = {
    "A+": "#EF4444",
    "A-": "#F97316",
    "B+": "#10B981",
    "B-": "#3B82F6",
    "AB+": "#8B5CF6",
    "AB-": "#EC4899",
    "O+": "#F59E0B",
    "O-": "#64748B",
  };
  return colors[bloodGroup as keyof typeof colors] || "#6B7280";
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
  const [donorGroup, setDonorGroup] = useState<string>("");

  const router = useRouter();
  // Fetch requests from Firebase
  useEffect(() => {
    const requestsRef = ref(db, "requests");
    const unsubscribe = onValue(requestsRef, (snapshot) => {
      const data = snapshot.val();
      const allRequests: BloodRequest[] = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0); // Set to start of day for comparison

      if (data) {
        Object.entries(data).forEach(([userId, userRequests]: any) => {
          if (userRequests) {
            Object.entries(userRequests).forEach(([id, value]: any) => {
              // Check if request is pending first
              if (value.status.toLowerCase() === "pending") {
                const hasNoDate =
                  !value.lastRequiredDate ||
                  value.lastRequiredDate.trim() === "";

                // If no date specified, include it
                if (hasNoDate) {
                  allRequests.push({ id, ...value });
                }
                // Otherwise check if date is valid and >= today
                else {
                  try {
                    const requestDate = new Date(value.lastRequiredDate);
                    if (!isNaN(requestDate.getTime()) && requestDate >= today) {
                      allRequests.push({ id, ...value });
                    }
                  } catch (e) {
                    console.log("Invalid date format:", value.lastRequiredDate);
                  }
                }
              }
            });
          }
        });

        // Sort with requests without dates first, then by date (closest first)
        allRequests.sort((a, b) => {
          if (!a.lastRequiredDate && !b.lastRequiredDate) return 0;
          if (!a.lastRequiredDate) return -1;
          if (!b.lastRequiredDate) return 1;
          return (
            new Date(a.lastRequiredDate).getTime() -
            new Date(b.lastRequiredDate).getTime()
          );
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
          setDonorGroup(data.bloodGroup || "");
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
  const handleAcceptRequest = async (request: BloodRequest) => {
    const acceptorId = getUserIdByRequestId(request.id);
    if (!acceptorId) {
      Alert.alert("Error", "Request not found.");
      return;
    }
    if (donorGroup !== request.bloodGroup) {
      Alert.alert("Error", "You can only accept requests for your blood group.");
      return;
    }
    try {
      const donorId = auth.currentUser?.uid;
      if (!donorId) {
        Alert.alert("Error", "User not authenticated.");
        return;
      }

      const today = new Date().toISOString(); // Get current date in ISO format

      // Create a batch update to ensure atomic operations
      const updates: Record<string, any> = {};

      // 1. Update the request status
      updates[`requests/${acceptorId}/${request.id}/status`] = "accepted";
      updates[`requests/${acceptorId}/${request.id}/donorId`] = donorId;

      // 2. Add to donor's donation history
      updates[`donates/${donorId}/${request.id}`] = {
        ...request,
        acceptedAt: today,
      };

      // 3. Update donor's last donation date
      updates[`users/${donorId}/lastDonate`] = today;

      // Perform all updates atomically
      await update(ref(db), updates);

      Alert.alert("Success", "Request accepted successfully.");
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
        <ActivityIndicator size="large" color="#DC2626" />
        <Text style={styles.loadingText}>Loading requests...</Text>
      </View>
    );
  }

  if (!showDonate) {
    return (
      <View style={[styles.container, styles.centeredContainer]}>
        <MaterialCommunityIcons name="blood-bag" size={48} color="#DC2626" />
        <Text style={styles.title}>Donor Registration Required</Text>
        <Text style={styles.subtitle}>
          You need to register as a donor to see blood requests
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerContainer}>
        <Text style={styles.headerTitle}>Blood Requests</Text>
        <TouchableOpacity
          style={styles.donationsButton}
          onPress={() => {
            router.push("/screens/MyDonation");
          }}
        >
          <MaterialCommunityIcons name="history" size={20} color="#FFFFFF" />
          <Text style={styles.donationsButtonText}>My Donations</Text>
        </TouchableOpacity>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialIcons
          name="search"
          size={20}
          color="#6B7280"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by hospital, blood group or name..."
          placeholderTextColor="#6B7280"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Location Permission Banner */}
      {!locationPermission && (
        <View style={styles.permissionBanner}>
          <MaterialIcons name="location-off" size={20} color="#FFFFFF" />
          <Text style={styles.permissionText}>
            Location access needed to show nearby requests
          </Text>
          <TouchableOpacity
            style={styles.permissionButton}
            onPress={refreshLocation}
          >
            <Text style={styles.permissionButtonText}>Enable</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Location Status */}
      {userLocation && (
        <View style={styles.locationStatus}>
          <MaterialIcons name="my-location" size={16} color="#10B981" />
          <Text style={styles.locationText}>Showing nearby requests</Text>
        </View>
      )}

      {/* Results List */}
      {filteredRequests.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="blood-bag" size={48} color="#9CA3AF" />
          <Text style={styles.emptyStateText}>No blood requests found</Text>
          {searchQuery && (
            <TouchableOpacity
              style={styles.clearSearchButton}
              onPress={() => setSearchQuery("")}
            >
              <Text style={styles.clearSearchText}>Clear search</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredRequests}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          renderItem={({ item }: { item: any }) => (
            <View style={styles.requestCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.requestName}>{item.name}</Text>
                <View
                  style={[
                    styles.bloodBadge,
                    { backgroundColor: getBloodGroupColor(item.bloodGroup) },
                  ]}
                >
                  <Text style={styles.bloodText}>{item.bloodGroup}</Text>
                </View>
              </View>

              <View style={styles.detailRow}>
                <MaterialIcons name="location-on" size={16} color="#3B82F6" />
                <TouchableOpacity
                  onPress={() =>
                    handleOpenMaps(item.location, item.coordinates)
                  }
                >
                  <Text style={styles.locationText}>{item.location}</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.detailRow}>
                <MaterialIcons name="access-time" size={16} color="#F59E0B" />
                <Text style={styles.urgencyText}>
                  Urgency: {item.condition}
                </Text>
              </View>

              <View style={styles.detailRow}>
                <MaterialIcons name="phone" size={16} color="#10B981" />
                <Text style={styles.contactText}>{item.contact}</Text>
              </View>
              {item.lastRequiredDate && (
                <View style={styles.detailRow}>
                  <MaterialIcons
                    name="event"
                    size={16}
                    style={styles.detailIcon}
                  />
                  <Text style={styles.detailText}>
                    Required by:{" "}
                    {format(new Date(item.lastRequiredDate), "MMM dd, yyyy")}
                  </Text>
                </View>
              )}
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.acceptButton}
                  onPress={() => handleAcceptRequest(item)}
                >
                  <Text style={styles.buttonText}>Accept Request</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.directionsButton}
                  onPress={() =>
                    handleOpenMapsWithCurrentLocation(item.location)
                  }
                >
                  <MaterialIcons name="directions" size={18} color="#FFFFFF" />
                  <Text style={styles.buttonText}>Directions</Text>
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
    backgroundColor: "#0F172A",
    padding: 16,
  },
  centeredContainer: {
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: "#E5E7EB",
    fontSize: 16,
    marginTop: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 20,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1E293B",
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    height: 48,
    color: "#FFFFFF",
    paddingLeft: 12,
    fontSize: 14,
  },
  searchIcon: {
    marginRight: 8,
  },
  permissionBanner: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#DC2626",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  permissionText: {
    color: "#FFFFFF",
    fontSize: 14,
    flex: 1,
    marginLeft: 8,
  },
  permissionButton: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  permissionButtonText: {
    color: "#DC2626",
    fontWeight: "600",
    fontSize: 14,
  },
  locationStatus: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  locationText: {
    color: "#E5E7EB",
    fontSize: 14,
    marginLeft: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyStateText: {
    color: "#9CA3AF",
    fontSize: 16,
    marginTop: 16,
    textAlign: "center",
  },
  clearSearchButton: {
    marginTop: 12,
    padding: 8,
  },
  clearSearchText: {
    color: "#3B82F6",
    fontSize: 14,
  },
  listContainer: {
    paddingBottom: 24,
  },
  requestCard: {
    backgroundColor: "#1E293B",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  requestName: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "600",
  },
  bloodBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  bloodText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  urgencyText: {
    color: "#F59E0B",
    marginLeft: 8,
    fontSize: 14,
  },
  contactText: {
    color: "#E5E7EB",
    marginLeft: 8,
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: "row",
    marginTop: 16,
  },
  acceptButton: {
    flex: 1,
    backgroundColor: "#DC2626",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    marginRight: 8,
  },
  directionsButton: {
    flex: 1,
    backgroundColor: "#3B82F6",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
    marginLeft: 8,
  },
  title: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: {
    color: "#9CA3AF",
    fontSize: 14,
    marginTop: 4,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  donationsButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#3B82F6",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  donationsButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "500",
    marginLeft: 6,
  },
  detailIcon: {
    marginRight: 8,
    color: "#757575", // Darker gray for icons
  },
  detailText: {
    fontSize: 14,
    color: "#E0E0E0", // Light gray for text
  },
});
