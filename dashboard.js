
import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// HTML elements
const loading = document.getElementById("loading");
const dashboard = document.getElementById("dashboard");
const logoutBtn = document.getElementById("logoutBtn");

const studentName = document.getElementById("studentName");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

// Check authentication
onAuthStateChanged(auth, async (user) => {

  if (!user) {
    window.location.replace("./auth.html");
    return;
  }

  try {

    // Get student profile from Firestore
    const studentRef = doc(db, "users", user.uid);
    const studentSnap = await getDoc(studentRef);

    if (!studentSnap.exists()) {
      loading.textContent =
        "Student profile not found. Please contact the administrator.";
      return;
    }

    const student = studentSnap.data();

    // Verify student role
    if (student.role !== "student") {
      loading.textContent =
        "Access denied. This dashboard is for students only.";
      return;
    }

    // Display student information
    const name =
      student.displayName ||
      student.fullName ||
      user.displayName ||
      "Student";

    studentName.textContent = name;
    profileName.textContent = name;
    profileEmail.textContent = user.email || student.email || "";

    // Show dashboard
    loading.hidden = true;
    dashboard.hidden = false;

  } catch (error) {

    console.error("Dashboard error:", error);

    loading.textContent =
      "Unable to load your dashboard. Please refresh and try again.";

  }

});

// Logout
logoutBtn.addEventListener("click", async () => {

  try {

    await signOut(auth);

    window.location.replace("./auth.html");

  } catch (error) {

    console.error("Logout error:", error);

    alert("Logout failed. Please try again.");

  }

});
