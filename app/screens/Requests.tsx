import { auth, db } from "@/firebaseConfig";
import { MaterialIcons } from "@expo/vector-icons";
import { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { format } from "date-fns";
import { onValue, ref, remove, update } from "firebase/database";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Linking,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type RequestData = {
  id?: string;
  bloodGroup: string;
  location: string;
  quantity: string;
  contact: string;
  condition: string;
  status: string;
  donorId?: string | null; // Optional field for donor ID
  lastRequiredDate?: string | null; // Optional field for last required date
};
export default function Requests() {
  const [requests, setRequests] = useState<RequestData[]>([]);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<RequestData | null>(
    null
  );
  const [donorDetailsModalVisible, setDonorDetailsModalVisible] =
    useState(false);
  const [donorData, setDonorData] = useState<null | {
    name: string;
    email: string;
    phone: string;
    address: string;
    bloodGroup: string;
    lastDonate?: string;
  }>(null);
  const [editedData, setEditedData] = useState<RequestData>({
    bloodGroup: "",
    location: "",
    quantity: "",
    contact: "",
    condition: "",
    status: "pending",
    donorId: "",
    lastRequiredDate: null,
  });
  const currentUser = auth.currentUser;
  useEffect(() => {
    if (!currentUser?.uid) return;
    const requestsRef = ref(db, `requests/${currentUser.uid}`);
    const unsubscribe = onValue(requestsRef, (snapshot) => {
      const data = snapshot.val() || {};
      const list = Object.entries(data).map(([key, value]) => {
        const request = value as RequestData;
        return {
          id: key,
          bloodGroup: request.bloodGroup ?? "",
          location: request.location ?? "",
          quantity: request.quantity ?? "",
          contact: request.contact ?? "",
          condition: request.condition ?? "",
          status: request.status ?? "",
          donorId: request.donorId ?? null, // Include donorId if available
          lastRequiredDate: request.lastRequiredDate ?? null, // Include lastRequiredDate if available
        };
      });
      setRequests(list);
    });
    return () => unsubscribe();
  }, [currentUser?.uid]);

  const handleCall = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };
  const handleEdit = (request: any) => {
    setSelectedRequest(request);
    setEditedData(request);
    setEditModalVisible(true);
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      "Delete Request",
      "Are you sure you want to delete this request?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => remove(ref(db, `requests/${currentUser?.uid}/${id}`)),
        },
      ]
    );
  };

  const handleSaveEdit = () => {
    if (!selectedRequest) return;
    update(
      ref(db, `requests/${currentUser?.uid}/${selectedRequest.id}`),
      editedData
    ).then(() => setEditModalVisible(false));
  };
  const handleDonorDetails = (donorId: string) => {
    const donorRef = ref(db, `users/${donorId}`);

    onValue(donorRef, (snapshot) => {
      const donorData = snapshot.val();
      if (donorData) {
        setDonorData(donorData);
        setDonorDetailsModalVisible(true);
      } else {
        Alert.alert("No donor details found.");
      }
    });
  };
  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.requestCard}>
      {(() => {
        // Determine if request is expired
        let status = item.status;
        let isExpired = false;
        if (
          item.status === "pending" &&
          item.lastRequiredDate &&
          new Date(item.lastRequiredDate) < new Date(new Date().toDateString())
        ) {
          status = "expired";
          isExpired = true;
        }
        return (
          <View
            style={[
              styles.statusBadge,
              {
                backgroundColor:
                  status === "accepted"
                    ? "#4CAF50"
                    : status === "expired"
                    ? "#B71C1C"
                    : "#FF9800",
                right: 16,
                top: 16,
              },
            ]}
          >
            <MaterialIcons
              name={
                status === "accepted"
                  ? "check-circle"
                  : status === "expired"
                  ? "cancel"
                  : "pending"
              }
              size={16}
              color="#FFF"
            />
            <Text style={styles.statusText}>{status}</Text>
          </View>
        );
      })()}

      {/* Blood Group Highlight */}
      <View style={styles.bloodGroupBadge}>
        <MaterialIcons name="bloodtype" size={18} color="#D32F2F" />
        <Text style={styles.bloodGroupText}>{item.bloodGroup}</Text>
      </View>

      {/* Request Details */}
      <View style={styles.detailRow}>
        <MaterialIcons name="location-on" size={16} style={styles.detailIcon} />
        <Text style={styles.detailText}>{item.location}</Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialIcons name="inventory" size={16} style={styles.detailIcon} />
        <Text style={styles.detailText}>{item.quantity} units needed</Text>
      </View>

      <View style={styles.detailRow}>
        <MaterialIcons name="phone" size={16} style={styles.detailIcon} />
        <Text style={styles.detailText}>{item.contact}</Text>
      </View>
      {item.lastRequiredDate && (
        <View style={styles.detailRow}>
          <MaterialIcons name="event" size={16} style={styles.detailIcon} />
          <Text style={styles.detailText}>
            Last Required:{" "}
            {format(new Date(item.lastRequiredDate), "MMM dd, yyyy")}
          </Text>
        </View>
      )}
      <View style={styles.detailRow}>
        <MaterialIcons
          name={item.condition === "Urgent" ? "warning" : "medical-services"}
          size={16}
          style={[
            styles.detailIcon,
            item.condition === "Urgent" && { color: "#D32F2F" },
          ]}
        />
        <Text
          style={[
            styles.detailText,
            item.condition === "Urgent" && styles.urgentText,
          ]}
        >
          {item.condition}
        </Text>
      </View>

      {/* Action Buttons */}
      <View style={styles.buttonRow}>
        {item.status === "accepted" ? (
          <TouchableOpacity
            style={styles.donorButton}
            onPress={() => handleDonorDetails(item.donorId)}
          >
            <MaterialIcons name="person-search" size={18} color="#FFF" />
            <Text style={styles.buttonText}>Donor Details</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => handleEdit(item)}
            >
              <MaterialIcons name="edit" size={18} color="#FFF" />
              <Text style={styles.buttonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleDelete(item.id)}
            >
              <MaterialIcons name="delete" size={18} color="#FFF" />
              <Text style={styles.buttonText}>Delete</Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Blood Requests</Text>
      <FlatList
        data={requests}
        keyExtractor={(item) => item.id ?? ""}
        renderItem={renderItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No requests found.</Text>
        }
      />
      <Modal visible={editModalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Edit Request</Text>
            <Text style={styles.requestText}>Blood Group</Text>
            <TextInput
              style={styles.input}
              placeholder="Blood Group"
              value={editedData.bloodGroup}
              onChangeText={(text) =>
                setEditedData({ ...editedData, bloodGroup: text })
              }
            />
            <Text style={styles.requestText}>Location</Text>
            <TextInput
              style={styles.input}
              placeholder="Location"
              value={editedData.location}
              onChangeText={(text) =>
                setEditedData({ ...editedData, location: text })
              }
            />
            <Text style={styles.requestText}>Quantity</Text>
            <TextInput
              style={styles.input}
              placeholder="Quantity"
              value={editedData.quantity}
              onChangeText={(text) =>
                setEditedData({ ...editedData, quantity: text })
              }
              keyboardType="numeric"
            />
            <Text style={styles.requestText}>Contact</Text>
            <TextInput
              style={styles.input}
              placeholder="Contact"
              value={editedData.contact}
              onChangeText={(text) =>
                setEditedData({ ...editedData, contact: text })
              }
            />
            <Text style={styles.requestText}>Condition</Text>
            <TextInput
              style={styles.input}
              placeholder="Condition"
              value={editedData.condition}
              onChangeText={(text) =>
                setEditedData({ ...editedData, condition: text })
              }
            />
            {/* Last Required Date Field */}
            <Text style={styles.label}>Last Required Date</Text>
            <TouchableOpacity
              style={styles.dateInput}
              onPress={() => {
                DateTimePickerAndroid.open({
                  value: editedData.lastRequiredDate
                    ? new Date(editedData.lastRequiredDate)
                    : new Date(),
                  onChange: (event, date) => {
                    if (date) {
                      setEditedData({
                        ...editedData,
                        lastRequiredDate: date.toISOString().split("T")[0],
                      });
                    }
                  },
                  mode: "date",
                  minimumDate: new Date(),
                });
              }}
            >
              <Text
                style={
                  editedData.lastRequiredDate
                    ? styles.dateText
                    : styles.datePlaceholder
                }
              >
                {editedData.lastRequiredDate || "Select last required date"}
              </Text>
              <MaterialIcons name="calendar-today" size={20} color="#9E9E9E" />
            </TouchableOpacity>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEdit}>
                <Text style={styles.btnText}>Save</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.btnText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={donorDetailsModalVisible && donorData !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setDonorDetailsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Donor Details</Text>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Name:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{donorData?.name}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Email:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{donorData?.email}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Phone:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{donorData?.phone}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Address:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{donorData?.address}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Blood Group:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>{donorData?.bloodGroup}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Last Donated:</Text>
              <View style={styles.infoValueColumn}>
                <Text style={styles.infoValue}>
                  {donorData?.lastDonate
                    ? format(new Date(donorData.lastDonate), "MMM dd, yyyy")
                    : "Never donated"}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.saveBtn}
              onPress={() => setDonorDetailsModalVisible(false)}
            >
              <Text style={styles.btnText}>Ok</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#121212", // Dark background
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#FF5252", // Brighter red for better visibility
    marginBottom: 20,
    textAlign: "center",
  },
  emptyText: {
    fontSize: 16,
    color: "#9E9E9E", // Medium gray
    textAlign: "center",
    marginTop: 40,
  },
  requestCard: {
    backgroundColor: "#1E1E1E", // Dark card background
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
    borderWidth: 1,
    borderColor: "#2D2D2D", // Subtle border
  },
  statusBadge: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  statusText: {
    color: "#FFF",
    fontSize: 12,
    fontWeight: "600",
    marginLeft: 4,
    textTransform: "capitalize",
  },
  bloodGroupBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2D1E1E", // Dark red background
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  bloodGroupText: {
    color: "#FF5252", // Bright red
    fontWeight: "700",
    fontSize: 14,
    marginLeft: 6,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  detailIcon: {
    marginRight: 8,
    color: "#757575", // Darker gray for icons
  },
  detailText: {
    fontSize: 14,
    color: "#E0E0E0", // Light gray for text
  },
  urgentText: {
    color: "#FF5252", // Bright red for urgency
    fontWeight: "600",
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
  },
  editButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1976D2", // Blue
    paddingVertical: 10,
    borderRadius: 8,
    marginRight: 8,
  },
  deleteButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#D32F2F", // Red
    paddingVertical: 10,
    borderRadius: 8,
  },
  donorButton: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#388E3C", // Green
    paddingVertical: 10,
    borderRadius: 8,
  },
  buttonText: {
    color: "#FFFFFF",
    fontWeight: "600",
    fontSize: 14,
    marginLeft: 6,
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.8)", // Darker overlay
    justifyContent: "center",
    alignItems: "center",
  },
  modalBox: {
    backgroundColor: "#1E1E1E", // Dark modal background
    borderRadius: 12,
    padding: 20,
    width: "90%",
    maxWidth: 400,
    borderWidth: 1,
    borderColor: "#2D2D2D",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FF5252", // Bright red
    marginBottom: 20,
    textAlign: "center",
  },
  requestText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#E0E0E0", // Light gray
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "#424242", // Dark border
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 14,
    backgroundColor: "#2D2D2D", // Dark input background
    color: "#FFFFFF", // White text
  },
  infoBox: {
    flexDirection: "row",
    marginBottom: 12,
  },
  infoLabel: {
    fontWeight: "600",
    color: "#9E9E9E", // Medium gray
    width: 100,
  },
  infoValue: {
    color: "#FFFFFF", // White for values
    flex: 1,
  },
  saveBtn: {
    backgroundColor: "#2196F3", // Blue
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  cancelBtn: {
    backgroundColor: "#424242", // Dark gray
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  btnText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  infoValueColumn: {
    flex: 1,
    paddingLeft: 8,
  },
  dateText: {
    color: "#E0E0E0",
    fontSize: 14,
  },
  neverDonatedText: {
    color: "#9E9E9E",
    fontStyle: "italic",
  },
  label: {
    fontSize: 16,
    color: "#E0E0E0",
    marginBottom: 8,
    marginTop: 12,
  },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1F2937",
    borderWidth: 1,
    borderColor: "#374151",
    borderRadius: 10,
    padding: 16,
    marginBottom: 16,
  },
  datePlaceholder: {
    color: "#9E9E9E",
    fontSize: 16,
  },
});
