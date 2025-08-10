import { auth, db } from "@/firebaseConfig";
import { MaterialCommunityIcons } from "@expo/vector-icons";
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
  const [donations, setDonations] = useState([]);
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
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Error: {error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Donation History</Text>

      <FlatList
        data={donations}
        keyExtractor={(item: any) => item.donationId}
        renderItem={({ item }) => (
          <View style={styles.donationCard}>
            <View style={styles.cardHeader}>
              <MaterialCommunityIcons
                name="blood-bag"
                size={24}
                color="#D10000"
              />
              <Text style={styles.bloodGroup}>
                {item.request?.bloodGroup || "Unknown"}
              </Text>
            </View>
            <Text style={styles.hospital}>{item.request?.name}</Text>
            <Text style={styles.hospital}>{item.request?.contact}</Text>
            <Text style={styles.hospital}>
              {item.request?.location || "No location specified"}
            </Text>
            <Text style={styles.date}>
              Donated on:{" "}
              {new Date(
                item.request?.timestamp || Date.now()
              ).toLocaleDateString()}
            </Text>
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
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#FF5252",
    marginBottom: 20,
    textAlign: "center",
  },
  donationCard: {
    backgroundColor: "#1E1E1E",
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2D2D2D",
  },
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  bloodGroup: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#FF5252",
    marginLeft: 10,
  },
  hospital: {
    fontSize: 16,
    color: "#E0E0E0",
    marginBottom: 4,
  },
  date: {
    fontSize: 14,
    color: "#9E9E9E",
    marginBottom: 4,
  },
  status: {
    fontSize: 14,
    color: "#4CAF50",
    fontWeight: "500",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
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
    marginTop: 20,
  },
});

export default MyDonationsScreen;
