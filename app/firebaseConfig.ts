import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAQLM1gzo40eLiEqAyNV9FDY8PLXEFcjZQ",
  authDomain: "maidmitraapp.firebaseapp.com",
  projectId: "maidmitraapp",
  storageBucket: "maidmitraapp.appspot.com",
  messagingSenderId: "128396411791",
  appId: "1:128396411791:web:605d38d168e2931e3541fa",
};

// Initialize Firebase app (avoid reinitialization on hot reload)
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Firebase services
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app); // ✅ Add this line for Firebase Storage

// Default export for Expo Router
export default function FirebaseConfig() {
  return null;
}

export { auth, db, storage };
