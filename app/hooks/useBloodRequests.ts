// /hooks/useBloodRequests.ts
import { db } from "@/firebaseConfig";
import { onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";
// Adjust this path to your type definition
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
export const useBloodRequests = () => {
  // 1. Internal state managed by the hook
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // 2. The entire useEffect logic is moved here
  useEffect(() => {
    const requestsRef = ref(db, "requests");
    const unsubscribe = onValue(requestsRef, (snapshot) => {
      const data = snapshot.val();
      const allRequests: BloodRequest[] = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (data) {
        Object.entries(data).forEach(([userId, userRequests]: any) => {
          if (userRequests) {
            Object.entries(userRequests).forEach(([id, value]: any) => {
              if (value.status.toLowerCase() === "pending") {
                const hasNoDate =
                  !value.lastRequiredDate ||
                  value.lastRequiredDate.trim() === "";

                if (hasNoDate) {
                  allRequests.push({ id, ...value });
                } else {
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

        // Sort the data
        allRequests.sort((a, b) => {
          if (!a.lastRequiredDate && !b.lastRequiredDate) return 0;
          if (!a.lastRequiredDate) return -1; // No date comes first
          if (!b.lastRequiredDate) return 1;
          return (
            new Date(a.lastRequiredDate).getTime() -
            new Date(b.lastRequiredDate).getTime()
          );
        });

        // 3. Update the hook's internal state
        setRequests(allRequests);
      } else {
        setRequests([]);
      }
      setLoading(false);
    });

    // The cleanup function is returned, just like before
    return () => unsubscribe();
  }, []); // Empty dependency array means this runs once on mount

  // 4. Return the state for the component to use
  return { requests, loading };
};