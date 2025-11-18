import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyAyOivyer2ON8RwOByTBRf-IAboCfJdld8",
  authDomain: "expense-tracker-747c6.firebaseapp.com",
  projectId: "expense-tracker-747c6",
  storageBucket: "expense-tracker-747c6.firebasestorage.app",
  messagingSenderId: "169124368882",
  appId: "1:169124368882:web:ae1849781f802c04f51b6b"
};
// ------------------------------------------------------

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export the Authentication and Database services so we can use them
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);