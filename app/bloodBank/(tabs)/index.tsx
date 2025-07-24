import { View, Text } from 'react-native';
import React, { useEffect, useState } from 'react';
import { getDatabase, ref, onValue } from 'firebase/database';
import { getAuth } from 'firebase/auth';

export default function Index() {
  const [reservedBlood, setReservedBlood] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();
    const user = auth.currentUser;
    if (!user) return;

    const db = getDatabase();
    const reservedBloodRef = ref(db, `bloodbanks/${user.uid}/reservedBlood`);

    const unsubscribe = onValue(reservedBloodRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        setReservedBlood(Object.values(data));
      } else {
        setReservedBlood([]);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <View>
        <Text>Loading reserved blood...</Text>
      </View>
    );
  }

  return (
    <View>
      <Text>Reserved Blood:</Text>
      {reservedBlood.length === 0 ? (
        <Text>No reserved blood found.</Text>
      ) : (
        reservedBlood.map((blood, idx) => (
          <View key={idx}>
            <Text>{JSON.stringify(blood)}</Text>
          </View>
        ))
      )}
    </View>
  );
}