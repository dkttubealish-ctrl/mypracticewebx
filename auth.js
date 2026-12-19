// ============================================
// 4U LEARNING - COMPLETE AUTHENTICATION SYSTEM
// Firebase Authentication + Firestore
// ============================================

import { auth, db } from "./firebase.js";

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// ============================================
// 1. HTML ELEMENTS
// ============================================

const authForm = document.getElementById("authForm");
const authPanel = document.getElementById("authPanel");
const studentDashboard = document.getElementById("studentDashboard");

const nameGroup = document.getElementById("nameGroup");
const studentName = document.getElementById("studentName");

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const message = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");

const loginTab = document.getElementById("loginTab");
const registerTab = document.getElementById("registerTab");

const forgotPassword = document.getElementById("forgotPassword");

const welcomeStudent = document.getElementById("welcomeStudent");
const studentEmail = document.getElementById("studentEmail");

const logoutButton = document.getElementById("logoutButton");
const yearElement = document.getElementById("year");

const requiredElements = {
  authForm,
  authPanel,
  studentDashboard,
  nameGroup,
  studentName,
  emailInput,
  passwordInput,
  message,
  submitButton,
  loginTab,
  registerTab,
  forgotPassword,
  welcomeStudent,
  studentEmail,
  logoutButton
};

for (const [name, element] of Object.entries(requiredElements)) {
  if (!element) {
    throw new Error("Missing HTML element: " + name);
  }
}

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// ============================================
// 2. APPLICATION STATE
// ============================================

let mode = "login";
let busy = false;
let authActionInProgress = false;
let routingInProgress = false;

const persistenceReady = setPersistence(
  auth,
  browserLocalPersistence
);

// ============================================
// 3. MESSAGE HANDLER
// ============================================

function showMessage(text, type = "error") {
  message.textContent = text;

  message.className =
    type === "success"
      ? "form-message success"
      : "form-message";
}

function clearMessage() {
  showMessage("");
}

// ============================================
// 4. FIREBASE ERROR HANDLER
// ============================================

function firebaseMessage(error) {
  console.error("Firebase error:", error);

  const errors = {
    "auth/email-already-in-use":
      "This email already has an account. Please log in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Password must contain at least 8 characters.",

    "auth/invalid-credential":
      "Your email or password is incorrect.",

    "auth/user-not-found":
      "No account was found with this email.",

    "auth/wrong-password":
      "Your password is incorrect.",

    "auth/too-many-requests":
      "Too many attempts. Try again later.",

    "auth/network-request-failed":
      "Check your internet connection.",

    "auth/operation-not-allowed":
      "Enable Email/Password authentication in Firebase.",

    "permission-denied":
      "Firestore permission denied. Check Firestore rules.",

    "unavailable":
      "Firebase is temporarily unavailable."
  };

  return errors[error.code] ||
    error.message ||
    "An unexpected error occurred.";
}

// ============================================
// 5. ADMIN VERIFICATION
// ============================================

function isAdministrator(profile) {

  const role = String(profile.role || "")
    .trim()
    .toLowerCase();

  const admin = profile.admin;

  return (
    role === "admin" ||
    admin === true ||
    (
      typeof admin === "string" &&
      admin.trim().toLowerCase() === "admin"
    )
  );
}

// ============================================
// 6. LOGIN AND REGISTRATION MODE
// ============================================

function setMode(nextMode) {

  mode = nextMode;

  const registering = mode === "register";

  nameGroup.hidden = !registering;

  studentName.required = registering;

  passwordInput.autocomplete =
    registering ? "new-password" : "current-password";

  submitButton.textContent =
    registering
      ? "Create student account"
      : "Log in";

  loginTab.classList.toggle("active", !registering);

  registerTab.classList.toggle("active", registering);

  loginTab.setAttribute(
    "aria-selected",
    String(!registering)
  );

  registerTab.setAttribute(
    "aria-selected",
    String(registering)
  );

  forgotPassword.hidden = registering;

  clearMessage();
}

loginTab.addEventListener("click", () => {
  if (!busy) setMode("login");
});

registerTab.addEventListener("click", () => {
  if (!busy) setMode("register");
});

// ============================================
// 7. BUTTON LOADING STATE
// ============================================

function setBusy(value) {

  busy = value;

  submitButton.disabled = value;

  loginTab.disabled = value;

  registerTab.disabled = value;

  if (value) {
    submitButton.textContent = "Please wait...";
  } else {
    submitButton.textContent =
      mode === "register"
        ? "Create student account"
        : "Log in";
  }
}

// ============================================
// 8. STUDENT DASHBOARD
// ============================================

function showStudentDashboard(user, profile) {

  const displayName =
    profile.displayName ||
    user.displayName ||
    "Student";

  welcomeStudent.textContent =
    "Welcome, " + displayName + "!";

  studentEmail.textContent = user.email || "";

  authPanel.hidden = true;

  studentDashboard.hidden = false;
}

// ============================================
// 9. ROUTE AUTHENTICATED USER
// ============================================

async function routeUser(user) {

  if (!user || routingInProgress) return;

  routingInProgress = true;

  try {

    console.log("AUTHENTICATION CHECK STARTED");

    console.log(
      "Firebase project:",
      auth.app.options.projectId
    );

    console.log("User UID:", user.uid);

    const profileRef = doc(
      db,
      "users",
      user.uid
    );

    const profileSnapshot = await getDoc(profileRef);

    if (!profileSnapshot.exists()) {

      throw new Error(
        "ACCOUNT_PROFILE_NOT_FOUND: Firestore user profile does not exist."
      );
    }

    const profile = profileSnapshot.data();

    if (profile.uid && profile.uid !== user.uid) {

      throw new Error(
        "ACCOUNT_UID_MISMATCH: Account UID does not match."
      );
    }

    console.log("User role:", profile.role);

    console.log("Admin field:", profile.admin);

    // ========================================
    // ADMINISTRATOR REDIRECTION
    // ========================================

    if (isAdministrator(profile)) {

      console.log("ADMINISTRATOR AUTHORIZED");

      console.log("Redirecting to admin.html");

      window.location.href = "./admin.html";

      return;
    }

    // ========================================
    // STUDENT AUTHORIZATION
    // ========================================

    const role = String(profile.role || "")
      .trim()
      .toLowerCase();

    if (role === "student") {

      if (!user.emailVerified) {

        try {
          await sendEmailVerification(user);
        } catch (error) {
          console.error(
            "Verification email error:",
            error
          );
        }

        await signOut(auth);

        authPanel.hidden = false;

        studentDashboard.hidden = true;

        showMessage(
          "Please verify your email before logging in."
        );

        return;
      }

      console.log("STUDENT AUTHORIZED");

      showStudentDashboard(user, profile);

      return;
    }

    // ========================================
    // UNKNOWN ROLE
    // ========================================

    await signOut(auth);

    throw new Error(
      "ACCOUNT_ROLE_NOT_AUTHORIZED: Your account does not have an authorized role."
    );

  } finally {

    routingInProgress = false;
  }
}

// ============================================
// 10. STUDENT REGISTRATION
// ============================================

async function registerStudent(email, password, name) {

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

  await setDoc(
    doc(db, "users", user.uid),
    {
      uid: user.uid,
      displayName: name,
      email: user.email,
      role: "student",
      createdAt: serverTimestamp()
    }
  );

  await sendEmailVerification(user);

  await signOut(auth);

  authForm.reset();

  setMode("login");

  showMessage(
    "Account created successfully. Check your email to verify your account.",
    "success"
  );
}

// ============================================
// 11. USER LOGIN
// ============================================

async function loginUser(email, password) {

  await persistenceReady;

  const credential =
    await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

  await routeUser(credential.user);
}

// ============================================
// 12. AUTHENTICATION FORM
// ============================================

authForm.addEventListener(
  "submit",
  async (event) => {

    event.preventDefault();

    if (busy) return;

    const email =
      emailInput.value.trim().toLowerCase();

    const password =
      passwordInput.value;

    const name =
      studentName.value.trim();

    if (!email || !password) {

      showMessage(
        "Enter your email and password."
      );

      return;
    }

    if (
      mode === "register" &&
      name.length < 2
    ) {

      showMessage(
        "Enter your full name."
      );

      return;
    }

    if (
      mode === "register" &&
      password.length < 8
    ) {

      showMessage(
        "Password must contain at least 8 characters."
      );

      return;
    }

    setBusy(true);

    authActionInProgress = true;

    clearMessage();

    try {

      await persistenceReady;

      if (mode === "register") {

        await registerStudent(
          email,
          password,
          name
        );

      } else {

        await loginUser(
          email,
          password
        );
      }

    } catch (error) {

      console.error(
        "Authentication failed:",
        error
      );

      showMessage(
        error.message?.startsWith("ACCOUNT_")
          ? error.message
          : firebaseMessage(error)
      );

    } finally {

      authActionInProgress = false;

      setBusy(false);
    }
  }
);

// ============================================
// 13. FORGOT PASSWORD
// ============================================

forgotPassword.addEventListener(
  "click",
  async () => {

    if (busy) return;

    const email =
      emailInput.value.trim().toLowerCase();

    if (!email) {

      showMessage(
        "Enter your email address first."
      );

      emailInput.focus();

      return;
    }

    try {

      await persistenceReady;

      await sendPasswordResetEmail(
        auth,
        email
      );

      showMessage(
        "Password reset instructions have been sent if this account exists.",
        "success"
      );

    } catch (error) {

      showMessage(firebaseMessage(error));
    }
  }
);

// ============================================
// 14. STUDENT LOGOUT
// ============================================

logoutButton.addEventListener(
  "click",
  async () => {

    try {

      await signOut(auth);

      studentDashboard.hidden = true;

      authPanel.hidden = false;

      authForm.reset();

      setMode("login");

      showMessage(
        "You have logged out successfully.",
        "success"
      );

    } catch (error) {

      showMessage(firebaseMessage(error));
    }
  }
);

// ============================================
// 15. RESTORE LOGIN SESSION
// ============================================

async function initializeAuthentication() {

  try {

    await persistenceReady;

    onAuthStateChanged(
      auth,
      async (user) => {

        if (authActionInProgress) return;

        if (!user) {

          studentDashboard.hidden = true;

          authPanel.hidden = false;

          return;
        }

        try {

          await routeUser(user);

        } catch (error) {

          console.error(
            "Session restoration failed:",
            error
          );

          showMessage(
            error.message?.startsWith("ACCOUNT_")
              ? error.message
              : firebaseMessage(error)
          );
        }
      }
    );

  } catch (error) {

    console.error(
      "Authentication initialization failed:",
      error
    );

    showMessage(firebaseMessage(error));
  }
}

// ============================================
// 16. START APPLICATION
// ============================================

setMode("login");

console.log(
  "4U Learning authentication initialized."
);

console.log(
  "Firebase project:",
  auth.app.options.projectId
);

initializeAuthentication();

// ============================================
// END
// ============================================