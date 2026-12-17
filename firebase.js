
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  setDoc
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

// 4UE Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDRq5V8F1bibxWUE1zOKqsPoXeHWUyiQlQ",
  authDomain: "ue--learning.firebaseapp.com",
  projectId: "ue--learning",
  storageBucket: "ue--learning.firebasestorage.app",
  messagingSenderId: "496257877417",
  appId: "1:496257877417:web:1fbd83c67949b26939f0b8"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize services
const auth = getAuth(app);
const db = getFirestore(app);

// Export Firebase services
export {
  app,
  auth,
  db,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  setDoc
};

console.log("4UE Firebase connected successfully!");
