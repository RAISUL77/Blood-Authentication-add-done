import { View, Text, TextInput, Button } from 'react-native'
import React, { useState } from 'react'
import { getDatabase, ref, push } from 'firebase/database';
import { router } from 'expo-router';
import { db } from '@/firebase';

export default function Request() {
    const [name, setName] = useState('');
    const [bloodGroup, setBloodGroup] = useState('');
    const [location, setLocation] = useState('');
    const [contact, setContact] = useState('');
    const [condition, setCondition] = useState('Stable');
    const [quantity, setQuantity] = useState(''); // New field

    const conditions = ['Stable', 'Serious', 'Critical'];

    const handleSubmit = () => {

        const requestData = { name, bloodGroup, location, contact, condition, quantity };
        push(ref(db, 'requests'), requestData)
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
            <TextInput
                style={{ borderWidth: 1, marginBottom: 8, padding: 8 }}
                value={bloodGroup}
                onChangeText={setBloodGroup}
                placeholder="e.g. A+, B-, O+"
                autoCapitalize="characters"
            />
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