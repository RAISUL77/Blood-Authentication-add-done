import { auth, db } from "@/firebaseConfig";
import { MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons";
import { onValue, ref } from "firebase/database";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from "react-native";

const MyDonationsScreen = () => {
  const [donations, setDonations] = useState<any>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const donorId = auth.currentUser?.uid;
        if (!donorId) {
          setError("User not authenticated");
          setLoading(false);
          return;
        }

        const donationsRef = ref(db, `donates/${donorId}`);

        const listener = onValue(
          donationsRef,
          (snapshot) => {
            const donationsData: any[] = [];
            snapshot.forEach((childSnapshot) => {
              donationsData.push({
                donationId: childSnapshot.key,
                ...childSnapshot.val(),
              });
            });
            setDonations(donationsData);
            setLoading(false);
          },
          (error) => {
            setError(error.message);
            setLoading(false);
          }
        );
      } catch (err: any) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchDonations();
  }, []);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#FF5252" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <MaterialIcons name="error-outline" size={24} color="#FF5252" />
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <MaterialCommunityIcons name="history" size={28} color="#FF5252" />
        <Text style={styles.title}>My Donation History</Text>
      </View>

      <FlatList
        data={donations}
        keyExtractor={(item: any) => item.donationId}
        renderItem={({ item }) => (
          <View style={styles.donationCard}>
            <View style={styles.cardHeader}>
              <MaterialCommunityIcons
                name="blood-bag"
                size={28}
                color="#FF5252"
              />
              <Text style={styles.bloodGroup}>
                {item?.bloodGroup || "Unknown"}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <MaterialIcons name="person" size={20} color="#9E9E9E" />
              <Text style={styles.detailText}>{item?.name || "Anonymous"}</Text>
            </View>

            <View style={styles.detailRow}>
              <MaterialIcons name="phone" size={20} color="#9E9E9E" />
              <Text style={styles.detailText}>
                {item?.contact || "Not provided"}
              </Text>
            </View>

            <View style={styles.detailRow}>
              <MaterialIcons name="location-on" size={20} color="#9E9E9E" />
              <Text style={styles.detailText}>
                {item?.location || "No location specified"}
              </Text>
            </View>

            <View style={styles.dateRow}>
              <MaterialIcons name="event" size={18} color="#9E9E9E" />
              <Text style={styles.dateText}>
                Donated on:{" "}
                {new Date(item?.timestamp || Date.now()).toLocaleDateString()}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialCommunityIcons
              name="blood-bag"
              size={48}
              color="#9E9E9E"
            />
            <Text style={styles.emptyText}>No donation records found</Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#121212",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FF5252",
    marginLeft: 8,
  },
  donationCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#FF5252",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#2D2D2D",
    paddingBottom: 8,
  },
  bloodGroup: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF5252",
    marginLeft: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  detailText: {
    fontSize: 15,
    color: "#E0E0E0",
    marginLeft: 10,
  },
  dateRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#2D2D2D",
  },
  dateText: {
    fontSize: 14,
    color: "#9E9E9E",
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 80,
  },
  emptyText: {
    fontSize: 16,
    color: "#9E9E9E",
    marginTop: 16,
  },
  errorText: {
    fontSize: 16,
    color: "#FF5252",
    textAlign: "center",
    marginTop: 12,
  },
  listContent: {
    paddingBottom: 20,
  },
});

export default MyDonationsScreen;