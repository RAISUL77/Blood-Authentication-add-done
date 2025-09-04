// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";
const firebaseConfig = {
  apiKey: "AIzaSyBT9Vh1PJ8t5OmgG_WpYg3QOu7pvFr4-KA",
  authDomain: "blood-finder-8ac37.firebaseapp.com",
  databaseURL: "https://blood-finder-8ac37-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "blood-finder-8ac37",
  storageBucket: "blood-finder-8ac37.firebasestorage.app",
  messagingSenderId: "99424365735",
  appId: "1:99424365735:web:5c397f609df26386b0bf82"
};



const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getDatabase(app,"https://blood-finder-8ac37-default-rtdb.asia-southeast1.firebasedatabase.app/");