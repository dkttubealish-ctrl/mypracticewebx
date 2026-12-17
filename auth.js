
// ========================================
// 4UE LEARNING - ADMIN + STUDENT AUTH
// ========================================

import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// ========================================
// 1. HTML ELEMENTS
// ========================================

const authForm = document.getElementById("authForm");
const nameGroup = document.getElementById("nameGroup");
const studentName = document.getElementById("studentName");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const message = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const forgotPassword = document.getElementById("forgotPassword");

const authPanel = document.getElementById("authPanel");
const studentDashboard = document.getElementById("studentDashboard");

const welcomeStudent = document.getElementById("welcomeStudent");
const studentEmail = document.getElementById("studentEmail");

const logoutButton = document.getElementById("logoutButton");

// ========================================
// 2. APPLICATION STATE
// ========================================

let mode = "login";
let busy = false;
let authActionInProgress = false;

document.getElementById("year").textContent =
  new Date().getFullYear();

// ========================================
// 3. MESSAGES
// ========================================

function showMessage(text, type = "error") {
  message.textContent = text;

  message.className =
    type === "success"
      ? "form-message success"
      : "form-message";
}

// ========================================
// 4. FIREBASE ERRORS
// ========================================

function firebaseMessage(error) {
  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please log in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Use at least 8 characters for your password.",

    "auth/invalid-credential":
      "Your email or password is incorrect.",

    "auth/too-many-requests":
      "Too many attempts. Try again later.",

    "auth/network-request-failed":
      "Check your internet connection.",

    "auth/operation-not-allowed":
      "Email and Password authentication is not enabled.",

    "permission-denied":
      "Firestore permission denied. Check security rules."
  };

  return errors[error.code] ||
    "An error occurred: " + (error.code || error.message);
}

// ========================================
// 5. LOGIN / REGISTER MODE
// ========================================

function setMode(nextMode) {
  mode = nextMode;

  const registering = mode === "register";

  nameGroup.hidden = !registering;
  studentName.required = registering;

  submitButton.textContent = registering
    ? "Create student account"
    : "Log in";

  loginTab.classList.toggle("active", !registering);
  registerTab.classList.toggle("active", registering);

  loginTab.setAttribute("aria-selected", String(!registering));
  registerTab.setAttribute("aria-selected", String(registering));

  forgotPassword.hidden = registering;

  showMessage("");
}

loginTab.addEventListener("click", () => setMode("login"));
registerTab.addEventListener("click", () => setMode("register"));

// ========================================
// 6. LOADING STATE
// ========================================

function setBusy(value) {
  busy = value;
  submitButton.disabled = value;

  submitButton.textContent = value
    ? "Please wait..."
    : mode === "register"
      ? "Create student account"
      : "Log in";
}

// ========================================
// 7. CHECK ACCOUNT ROLE
// ========================================

async function routeUser(user) {

  // Find account profile using Firebase UID
  const profileRef = doc(db, "users", user.uid);
  const profileSnapshot = await getDoc(profileRef);

  if (!profileSnapshot.exists()) {
    throw new Error(
      "Account profile not found. Contact the administrator."
    );
  }

  const profile = profileSnapshot.data();

  // ADMIN ACCOUNT
  if (profile.role === "admin") {

    window.location.replace("admin-dashboard.html");
    return;
  }

  // STUDENT ACCOUNT
  if (profile.role === "student") {

    if (!user.emailVerified) {

      await sendEmailVerification(user);
      await signOut(auth);

      showMessage(
        "Please verify your email before accessing your student account."
      );

      return;
    }

    welcomeStudent.textContent =
      "Welcome, " +
      (profile.displayName || user.displayName || "Student") +
      "!";

    studentEmail.textContent = user.email || "";

    authPanel.hidden = true;
    studentDashboard.hidden = false;

    return;
  }

  // UNKNOWN ROLE
  await signOut(auth);

  throw new Error(
    "Account role is not authorized. Contact the administrator."
  );
}

// ========================================
// 8. REGISTRATION AND LOGIN
// ========================================

authForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (busy) return;

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;
  const name = studentName.value.trim();

  if (mode === "register" && name.length < 2) {
    showMessage("Please enter your full name.");
    return;
  }

  setBusy(true);
  authActionInProgress = true;
  showMessage("");

  try {

    // STUDENT REGISTRATION
    if (mode === "register") {

      const credential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      const user = credential.user;

      await updateProfile(user, {
        displayName: name
      });

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        displayName: name,
        email: user.email,
        role: "student",
        createdAt: serverTimestamp()
      });

      await sendEmailVerification(user);
      await signOut(auth);

      authForm.reset();
      setMode("login");

      showMessage(
        "Account created! Check your email and verify your address.",
        "success"
      );

    }

    // ADMIN OR STUDENT LOGIN
    else {

      const credential =
        await signInWithEmailAndPassword(
          auth,
          email,
          password
        );

      await routeUser(credential.user);
    }

  } catch (error) {

    console.error("4UE Authentication Error:", error);

    showMessage(firebaseMessage(error));

  } finally {

    authActionInProgress = false;
    setBusy(false);
  }

});

// ========================================
// 9. FORGOT PASSWORD
// ========================================

forgotPassword.addEventListener("click", async () => {

  const email = emailInput.value.trim().toLowerCase();

  if (!email) {
    showMessage("Enter your email address first.");
    emailInput.focus();
    return;
  }

  try {

    await sendPasswordResetEmail(auth, email);

    showMessage(
      "If an account exists, a password reset email has been sent.",
      "success"
    );

  } catch (error) {
    showMessage(firebaseMessage(error));
  }

});

// ========================================
// 10. STUDENT LOGOUT
// ========================================

logoutButton.addEventListener("click", async () => {

  try {

    await signOut(auth);

    studentDashboard.hidden = true;
    authPanel.hidden = false;

    authForm.reset();
    setMode("login");

    showMessage("You have logged out successfully.", "success");

  } catch (error) {
    showMessage(firebaseMessage(error));
  }

});

// ========================================
// 11. RESTORE LOGIN SESSION
// ========================================

onAuthStateChanged(auth, async (user) => {

  if (authActionInProgress) return;

  if (!user) {

    studentDashboard.hidden = true;
    authPanel.hidden = false;

    return;
  }

  try {

    await routeUser(user);

  } catch (error) {

    console.error("Account verification error:", error);

    showMessage(firebaseMessage(error));

    if (auth.currentUser) {
      await signOut(auth);
    }

  }

});

// ========================================
// END OF 4UE AUTHENTICATION
// ========================================
