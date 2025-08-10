import { auth, db } from "@/firebaseConfig";
import { router } from "expo-router";
import { push, ref } from "firebase/database";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Request() {
  const [name, setName] = useState("");
  const [bloodGroup, setBloodGroup] = useState("");
  const [location, setLocation] = useState("");
  const [contact, setContact] = useState("");
  const [condition, setCondition] = useState("Stable");
  const [quantity, setQuantity] = useState(""); // New field
  const [status, setStatus] = useState("pending"); // New field for request status
  const conditions = ["Stable", "Serious", "Critical"];

  const handleSubmit = () => {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      console.error("No user is currently signed in.");
      return;
    }

    const requestData = {
      name,
      bloodGroup,
      location,
      contact,
      condition,
      quantity,
      status,
    };
    push(ref(db, `requests/${currentUser.uid}`), requestData)
      .then(() => {
        router.replace("/users/(tabs)" as any);
      })
      .catch((error) => {
        console.error("Error saving request:", error);
      });
  };

  return (
  <KeyboardAvoidingView
    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    style={styles.container}
    keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
  >
    <ScrollView 
      contentContainerStyle={styles.scrollContainer}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.header}>Blood Request Form</Text>
      
      {/* Name Field */}
      <Text style={styles.label}>Full Name</Text>
      <TextInput
        style={styles.input}
        value={name}
        onChangeText={setName}
        placeholder="Enter your name"
        placeholderTextColor="#9E9E9E"
        autoCapitalize="words"
      />

      {/* Blood Group Selection */}
      <Text style={styles.label}>Blood Group</Text>
      <View style={styles.bloodGroupContainer}>
        {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => (
          <TouchableOpacity
            key={group}
            style={[
              styles.bloodGroupButton,
              bloodGroup === group && styles.selectedBloodGroup
            ]}
            onPress={() => setBloodGroup(group)}
          >
            <Text style={[
              styles.bloodGroupText,
              bloodGroup === group && styles.selectedBloodGroupText
            ]}>
              {group}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Location Field */}
      <Text style={styles.label}>Location</Text>
      <TextInput
        style={styles.input}
        value={location}
        onChangeText={setLocation}
        placeholder="Enter hospital or address"
        placeholderTextColor="#9E9E9E"
      />

      {/* Contact Field */}
      <Text style={styles.label}>Contact Number</Text>
      <TextInput
        style={styles.input}
        value={contact}
        onChangeText={setContact}
        placeholder="Enter phone number"
        placeholderTextColor="#9E9E9E"
        keyboardType="phone-pad"
      />

      {/* Quantity Field */}
      <Text style={styles.label}>Quantity Needed (units)</Text>
      <TextInput
        style={styles.input}
        value={quantity}
        onChangeText={setQuantity}
        placeholder="Enter blood units needed"
        placeholderTextColor="#9E9E9E"
        keyboardType="numeric"
      />

      {/* Condition Selection */}
      <Text style={styles.label}>Patient Condition</Text>
      <View style={styles.conditionContainer}>
        {["Normal", "Urgent", "Critical"].map((c) => (
          <TouchableOpacity
            key={c}
            style={[
              styles.conditionButton,
              condition === c && styles.selectedConditionButton
            ]}
            onPress={() => setCondition(c)}
          >
            <Text style={[
              styles.conditionText,
              condition === c && styles.selectedConditionText
            ]}>
              {c}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Submit Button */}
      <TouchableOpacity
        style={[
          styles.submitButton,
          (!name.trim() || !bloodGroup.trim() || !location.trim() || 
           !contact.trim() || !condition.trim() || !quantity.trim()) && 
          styles.disabledButton
        ]}
        onPress={handleSubmit}
        disabled={
          !name.trim() || !bloodGroup.trim() || !location.trim() || 
          !contact.trim() || !condition.trim() || !quantity.trim()
        }
      >
        <Text style={styles.submitButtonText}>Submit Request</Text>
      </TouchableOpacity>

      {/* Extra padding at bottom for keyboard */}
      <View style={{ height: 100 }} />
    </ScrollView>
  </KeyboardAvoidingView>
);
}
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  scrollContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FF5252",
    marginBottom: 25,
    textAlign: "center",
  },
  label: {
    fontSize: 16,
    color: "#E0E0E0",
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: "#1E1E1E",
    borderWidth: 1,
    borderColor: "#424242",
    borderRadius: 10,
    padding: 14,
    color: "#FFFFFF",
    fontSize: 16,
    marginBottom: 15,
  },
  bloodGroupContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  bloodGroupButton: {
    width: "22%",
    aspectRatio: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#1E1E1E",
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#424242",
  },
  selectedBloodGroup: {
    backgroundColor: "#D32F2F",
    borderColor: "#FF5252",
  },
  bloodGroupText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
  selectedBloodGroupText: {
    color: "#FFFFFF",
  },
  conditionContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  conditionButton: {
    flex: 1,
    padding: 12,
    marginHorizontal: 4,
    backgroundColor: "#1E1E1E",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#424242",
    alignItems: "center",
  },
  selectedConditionButton: {
    backgroundColor: "#D32F2F",
    borderColor: "#FF5252",
  },
  conditionText: {
    color: "#E0E0E0",
    fontSize: 14,
  },
  selectedConditionText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  submitButton: {
    backgroundColor: "#D32F2F",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  disabledButton: {
    backgroundColor: "#424242",
    opacity: 0.7,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});
