// 1. Import dependencies
import { auth, provider, db } from './firebase-config.js';
import { signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";
import { doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

const googleBtn = document.getElementById('google-login-btn');

// 2. Add Event Listener to the HTML Button
googleBtn.addEventListener('click', async () => {
    try {
        // This opens the Google Login Popup
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        
        console.log("Logged in as:", user.displayName);
        
        // After successful login, check/create database entry
        await checkAndCreateUserInDatabase(user);

    } catch (error) {
        console.error("Login Failed:", error.message);
        alert("Login failed: " + error.message);
    }
});

// 3. Function to handle database entry (Wallet creation)
async function checkAndCreateUserInDatabase(user) {
    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
        // FIRST TIME USER: Create wallet with 0 balance
        await setDoc(userRef, {
            name: user.displayName,
            email: user.email,
            balance: 0,         // Creating the wallet
            role: 'user',       // Default role
            createdAt: serverTimestamp(),
            isBlocked: false
        });
        console.log("New user wallet created!");
    } else {
        // RETURNING USER: Check if blocked
        if(userSnap.data().isBlocked) {
            alert("Your account has been blocked by Admin.");
            auth.signOut(); // Force logout
        }
    }
}

// 4. Session State Listener (Keeps user logged in on refresh)
onAuthStateChanged(auth, (user) => {
    if (user) {
        // User is signed in, show Dashboard, hide Login Page
        document.getElementById('login-page').classList.add('hidden');
        document.getElementById('main-app').classList.remove('hidden');
        document.getElementById('user-name').innerText = user.displayName;
    } else {
        // No user is signed in, show Login Page
        document.getElementById('login-page').classList.remove('hidden');
        document.getElementById('main-app').classList.add('hidden');
    }
});