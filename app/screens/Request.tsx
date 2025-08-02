import { auth, db } from '@/firebaseConfig';
import { router } from 'expo-router';
import { push, ref } from 'firebase/database';
import React, { useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';

export default function Request() {
    const [name, setName] = useState('');
    const [bloodGroup, setBloodGroup] = useState('');
    const [location, setLocation] = useState('');
    const [contact, setContact] = useState('');
    const [condition, setCondition] = useState('Stable');
    const [quantity, setQuantity] = useState(''); // New field
    const [status, setStatus] = useState('pending'); // New field for request status
    const conditions = ['Stable', 'Serious', 'Critical'];


    const handleSubmit = () => {
        const currentUser = auth.currentUser;

        if (!currentUser) {
            console.error('No user is currently signed in.');
            return;
        }

        const requestData = { name, bloodGroup, location, contact, condition, quantity, status };
        push(ref(db, `requests/${currentUser.uid}`), requestData)
            .then(() => {
                router.replace('/users/(tabs)' as any);
            })
            .catch((error) => {
                console.error('Error saving request:', error);
            });
    };

    return (
        <View style={{ padding: 16 }}>
            <Text style={{ fontSize: 24, marginBottom: 16 }}>Blood Request Form</Text>
            <Text>Name</Text>
            <TextInput
                style={{ borderWidth: 1, marginBottom: 8, padding: 8 }}
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                autoCapitalize="words"
            />
            <Text>Blood Group</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
                {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((group) => (
                    <Button
                        key={group}
                        title={group}
                        onPress={() => setBloodGroup(group)}
                        color={bloodGroup === group ? 'red' : undefined}
                    />
                ))}
            </View>
            <Text>Location</Text>
            <TextInput
                style={{ borderWidth: 1, marginBottom: 8, padding: 8 }}
                value={location}
                onChangeText={setLocation}
                placeholder="Enter location"
            />
            <Text>Contact</Text>
            <TextInput
                style={{ borderWidth: 1, marginBottom: 8, padding: 8 }}
                value={contact}
                onChangeText={setContact}
                placeholder="Enter contact number"
                keyboardType="phone-pad"
            />
            <Text>Quantity of Blood (units)</Text>
            <TextInput
                style={{ borderWidth: 1, marginBottom: 8, padding: 8 }}
                value={quantity}
                onChangeText={setQuantity}
                placeholder="Enter quantity needed"
                keyboardType="numeric"
            />
            <Text>Patient Condition</Text>
            <View style={{ flexDirection: 'row', marginBottom: 8 }}>
                {conditions.map((c) => (
                    <Button
                        key={c}
                        title={c}
                        onPress={() => setCondition(c)}
                        color={condition === c ? 'red' : undefined}
                    />
                ))}
            </View>
            <Button
                title="Submit Request"
                onPress={handleSubmit}
                disabled={
                    !name.trim() ||
                    !bloodGroup.trim() ||
                    !location.trim() ||
                    !contact.trim() ||
                    !condition.trim() ||
                    !quantity.trim()
                }
            />
        </View>
    )
}