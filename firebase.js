
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import { getFirestore } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAy9J6n9Otepq2mZgUBCTx4yY0bfpvVgJA",
  authDomain: "ue-learning-app.firebaseapp.com",
  projectId: "ue-learning-app",
  storageBucket: "ue-learning-app.firebasestorage.app",
  messagingSenderId: "470938851225",
  appId: "1:470938851225:web:c5aef1e867b93703602508"
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);

const db = getFirestore(app);

export { app, auth, db };
