import { initializeApp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-app.js";
// 1. Import Auth functions
import { getAuth, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCzCegBYeuHI8iiwbTW5gSdTdPedolIW2U",
  authDomain: "sktc-dc2e2.firebaseapp.com",
  databaseURL: "https://sktc-dc2e2-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "sktc-dc2e2",
  storageBucket: "sktc-dc2e2.firebasestorage.app",
  messagingSenderId: "572422226934",
  appId: "1:572422226934:web:b02b9cd9bcf0ec6e433dd7",
  measurementId: "G-2G0TSYNDKF"
};

const app = initializeApp(firebaseConfig);

// 2. Initialize Auth and Provider
const auth = getAuth(app);
const provider = new GoogleAuthProvider(); 

const db = getFirestore(app);

// 3. Export them to use in app.js
export { auth, provider, db };