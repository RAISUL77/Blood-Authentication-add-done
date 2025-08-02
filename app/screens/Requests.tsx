import { auth, db } from "@/firebaseConfig";
import { onValue, ref, remove, update } from "firebase/database";
import { useEffect, useState } from "react";
import {
    Alert,
    FlatList,
    Linking,
    Modal,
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
  }>(null);
  const [editedData, setEditedData] = useState<RequestData>({
    bloodGroup: "",
    location: "",
    quantity: "",
    contact: "",
    condition: "",
    status: "pending",
    donorId: "",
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
      <Text style={styles.requestText}>Blood Group: {item.bloodGroup}</Text>
      <Text style={styles.requestText}>Location: {item.location}</Text>
      <Text style={styles.requestText}>Quantity: {item.quantity}</Text>
      <Text style={styles.requestText}>Contact: {item.contact}</Text>
      <Text style={styles.requestText}>Condition: {item.condition}</Text>
      <Text style={styles.requestText}>Status: {item.status}</Text>
      <View style={styles.buttonRow}>
        {item.status === "accepted" ? (
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: "#1976d2" }]}
            onPress={() => {
              handleDonorDetails(item.donorId);
            }}
          >
            <Text style={styles.btnText}>View Donor Details</Text>
          </TouchableOpacity>
        ) : (
          <>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => handleEdit(item)}
            >
              <Text style={styles.btnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={() => handleDelete(item.id)}
            >
              <Text style={styles.btnText}>Delete</Text>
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
const styles = {
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold" as const,
    marginBottom: 16,
    textAlign: "center" as const,
    color: "#d32f2f",
  },
  requestCard: {
    backgroundColor: "#f8f8f8",
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
  },
  requestText: {
    fontSize: 16,
    marginBottom: 4,
    color: "#333",
  },
  buttonRow: {
    flexDirection: "row" as const,
    justifyContent: "space-between" as const,
    marginTop: 12,
  },
  editBtn: {
    backgroundColor: "#1976d2",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginRight: 8,
  },
  deleteBtn: {
    backgroundColor: "#d32f2f",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  btnText: {
    color: "#fff",
    fontWeight: "bold" as const,
    fontSize: 16,
  },
  emptyText: {
    textAlign: "center" as const,
    color: "#888",
    fontSize: 16,
    marginTop: 32,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center" as const,
    alignItems: "center" as const,
  },
  modalBox: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 24,
    width: "90%" as const,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold" as const,
    marginBottom: 16,
    textAlign: "center" as const,
    color: "#1976d2",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    padding: 10,
    marginBottom: 12,
    fontSize: 16,
    backgroundColor: "#fafafa",
  },
  saveBtn: {
    backgroundColor: "#388e3c",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
    marginRight: 8,
  },
  cancelBtn: {
    backgroundColor: "#757575",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  infoBox: {
    flexDirection: "row" as const,
    alignItems: "center" as const,
    marginBottom: 8,
  },
  infoLabel: {
    fontWeight: "bold" as const,
    fontSize: 16,
    color: "#1976d2",
    width: 110,
  },
  infoValueColumn: {
    flex: 1,
    flexDirection: "column" as const,
  },
  infoValue: {
    fontSize: 16,
    color: "#333",
  },
};
