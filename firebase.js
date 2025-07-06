// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBdFhITMogFQ14qmNwu4ym4SRZdZERwPhE",
  authDomain: "auth-93732.firebaseapp.com",
  projectId: "auth-93732",
  storageBucket: "auth-93732.firebasestorage.app",
  messagingSenderId: "233119747514",
  appId: "1:233119747514:web:274a25470899e874f82183",
  measurementId: "G-CKGB6DQ1TY"
};

// Initialize Firebase
import { getAuth } from "firebase/auth";
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);