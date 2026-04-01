import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCsgAPEn0XZQquzrLVZ7aloU3limFdu2v8",
  authDomain: "fixsure-69832.firebaseapp.com",
  projectId: "fixsure-69832",
  storageBucket: "fixsure-69832.firebasestorage.app",
  messagingSenderId: "990741473183",
  appId: "1:990741473183:web:9d86606bd257861f8d3faa"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;