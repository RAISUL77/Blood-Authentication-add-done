// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
const firebaseConfig = {
  apiKey: "AIzaSyDY3P6eK1_h4DJzbT4MXvvDiFSDE_36PCM",
  authDomain: "blood-donation-67ef4.firebaseapp.com",
  projectId: "blood-donation-67ef4",
  storageBucket: "blood-donation-67ef4.firebasestorage.app",
  messagingSenderId: "273179278220",
  appId: "1:273179278220:web:e47846da21c662cbe634a9",
  measurementId: "G-Q8N5F27DXH"
};



const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app,"https://blood-donation-67ef4-default-rtdb.asia-southeast1.firebasedatabase.app/");