
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  "projectId": "agrisure-ai",
  "appId": "1:672986002035:web:69a6fe103ad86db6197006",
  "storageBucket": "agrisure-ai.firebasestorage.app",
  "apiKey": "AIzaSyB5qMt8mB-tuChpY5oZBckoJ0XL0WudsRc",
  "authDomain": "agrisure-ai.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "672986002035"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth };
