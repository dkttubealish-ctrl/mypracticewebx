
import { auth, db } from "./firebase.js";

import {
  onAuthStateChanged,
  signOut,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const loading = document.getElementById("loading");
const dashboard = document.getElementById("adminDashboard");
const logoutBtn = document.getElementById("logoutBtn");

const adminName = document.getElementById("adminName");
const profileName = document.getElementById("profileName");
const profileEmail = document.getElementById("profileEmail");

function showError(message) {
  loading.hidden = false;
  dashboard.hidden = true;
  loading.textContent = message;
}

function isAdmin(profile) {
  const role = String(profile.role || "").trim().toLowerCase();
  const admin = profile.admin;

  return (
    role === "admin" ||
    admin === true ||
    String(admin || "").trim().toLowerCase() === "admin"
  );
}

async function verifyAdmin(user) {
  if (!user) {
    window.location.replace("./auth.html");
    return;
  }

  try {
    const profileRef = doc(db, "users", user.uid);
    const profileSnap = await getDoc(profileRef);

    if (!profileSnap.exists()) {
      showError("Administrator profile not found in Firestore.");
      return;
    }

    const profile = profileSnap.data();

    console.log("Admin verification:", {
      uid: user.uid,
      email: user.email,
      role: profile.role,
      admin: profile.admin,
      projectId: auth.app.options.projectId
    });

    if (!isAdmin(profile)) {
      showError("Access denied. Administrator permission required.");
      return;
    }

    const name =
      profile.displayName ||
      profile.fullName ||
      user.displayName ||
      "Administrator";

    adminName.textContent = name;
    profileName.textContent = name;
    profileEmail.textContent = user.email || profile.email || "";

    loading.hidden = true;
    dashboard.hidden = false;

  } catch (error) {
    console.error("Admin verification error:", error);
    showError(
      "Unable to verify administrator. Check internet connection and Firestore permissions."
    );
  }
}

async function initializeDashboard() {
  try {
    await setPersistence(auth, browserLocalPersistence);

    onAuthStateChanged(auth, async (user) => {
      await verifyAdmin(user);
    });

  } catch (error) {
    console.error("Authentication initialization error:", error);
    showError("Unable to initialize Firebase authentication.");
  }
}

logoutBtn.addEventListener("click", async () => {
  try {
    await signOut(auth);
    window.location.replace("./auth.html");
  } catch (error) {
    console.error("Logout error:", error);
    alert("Logout failed. Please try again.");
  }
});

initializeDashboard();

