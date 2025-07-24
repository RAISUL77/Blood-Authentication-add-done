import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet, TouchableOpacity } from 'react-native';
import { getDatabase, ref, push } from 'firebase/database';
import { getAuth } from 'firebase/auth';

const bloodGroups: string[] = [
    'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
];

export default function Add() {
    const [bloodGroup, setBloodGroup] = useState('');
    const [quantity, setQuantity] = useState('');

    const handleChange = (field: string, value: string) => {
        if (field === 'bloodGroup') {
            setBloodGroup(value);
        }
    };

    const handleSave = async () => {
        if (!bloodGroup || !quantity) {
            Alert.alert('Please fill all fields');
            return;
        }

        try {
            const db = getDatabase();
            const auth = getAuth();
            const user = auth.currentUser;
            if (!user) {
                Alert.alert('User not authenticated');
                return;
            }
            await push(ref(db, `bloodbanks/${user.uid}/reservedBlood`), {
                bloodGroup,
                quantity,
                timestamp: Date.now(),
            });
            Alert.alert('Saved successfully');
            setBloodGroup('');
            setQuantity('');
        } catch (error) {
            Alert.alert('Error saving data');
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.label}>Blood Group</Text>
            <View style={styles.pickerContainer}>
                <Text style={styles.pickerLabel}>Blood Group*</Text>
                <View style={styles.bloodGroupContainer}>
                    {bloodGroups.map((group: string) => (
                        <TouchableOpacity
                            key={group}
                            style={[
                                styles.bloodGroupButton,
                                bloodGroup === group && styles.selectedBloodGroup
                            ]}
                            onPress={() => handleChange('bloodGroup', group)}
                        >
                            <Text style={styles.bloodGroupText}>{group}</Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>
            <Text style={styles.label}>Quantity (units)</Text>
            <TextInput
                style={styles.input}
                value={quantity}
                onChangeText={setQuantity}
                placeholder="e.g. 2"
                keyboardType="numeric"
            />
            <Button title="Save" onPress={handleSave} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { padding: 16 },
    label: { marginTop: 12, marginBottom: 4 },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 4,
        padding: 8,
        marginBottom: 8,
    },
    pickerContainer: {
        marginVertical: 12,
    },
    pickerLabel: {
        fontWeight: 'bold',
        marginBottom: 8,
    },
    bloodGroupContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 8,
    },
    bloodGroupButton: {
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#888',
        marginRight: 8,
        marginBottom: 8,
        backgroundColor: '#f5f5f5',
    },
    selectedBloodGroup: {
        backgroundColor: '#c00',
        borderColor: '#c00',
    },
    bloodGroupText: {
        color: '#333',
        fontWeight: 'bold',
    },
});