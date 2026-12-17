
import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const loading = document.getElementById("loading");
const adminDashboard = document.getElementById("adminDashboard");
const logoutBtn = document.getElementById("logoutBtn");

const adminName = document.getElementById("adminName");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

// Verify administrator account
onAuthStateChanged(auth, async (user) => {

  if (!user) {
    window.location.replace("./auth.html");
    return;
  }

  try {

    const adminRef = doc(db, "users", user.uid);
    const adminSnap = await getDoc(adminRef);

    if (!adminSnap.exists()) {
      loading.textContent = "Administrator profile not found.";
      return;
    }

    const admin = adminSnap.data();

    // Check administrator role
    if (admin.role !== "admin") {
      loading.textContent =
        "Access denied. Administrator permission required.";
      await signOut(auth);
      window.location.replace("./auth.html");
      return;
    }

    // Display administrator information
    const name =
      admin.displayName ||
      admin.fullName ||
      user.displayName ||
      "Administrator";

    adminName.textContent = name;
    profileName.textContent = name;
    profileEmail.textContent = user.email || admin.email || "";

    loading.hidden = true;
    adminDashboard.hidden = false;

  } catch (error) {

    console.error("Admin dashboard error:", error);

    loading.textContent =
      "Unable to verify administrator account. Check Firebase permissions.";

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
