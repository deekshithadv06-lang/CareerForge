import { initializeApp } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyDvcFtMBRDFDIXiE0lIVbKnvArNfdWVbFQ",
    authDomain: "careerforge-31396.firebaseapp.com",
    projectId: "careerforge-31396",
    storageBucket: "careerforge-31396.firebasestorage.app",
    messagingSenderId: "285131939417",
    appId: "1:285131939417:web:d0f10cdebf c8b1637e9b48".replace(" ", "")
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Firebase Authentication
export const auth = getAuth(app);

// Firestore Database
export const db = getFirestore(app);