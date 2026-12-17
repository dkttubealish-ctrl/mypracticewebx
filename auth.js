
// ========================================
// 4UE LEARNING - STUDENT AUTHENTICATION
// ========================================

// Import Firebase configuration
import { auth, db } from "./firebase.js";

// Import Firebase Authentication functions
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    updateProfile,
    sendEmailVerification,
    sendPasswordResetEmail,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

// Import Firestore functions
import {
    doc,
    setDoc,
    getDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";


// ========================================
// 1. SELECT HTML ELEMENTS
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
// 3. DISPLAY MESSAGES
// ========================================

function showMessage(text, type = "error") {

    message.textContent = text;

    message.className =
        type === "success"
            ? "form-message success"
            : "form-message";
}


// ========================================
// 4. FIREBASE ERROR HANDLING
// ========================================

function firebaseMessage(error) {

    const errors = {

        "auth/email-already-in-use":
            "This email already has an account. Please log in.",

        "auth/invalid-email":
            "Please enter a valid email address.",

        "auth/weak-password":
            "Your password is too weak. Use at least 8 characters.",

        "auth/invalid-credential":
            "Your email or password is incorrect.",

        "auth/too-many-requests":
            "Too many attempts. Please try again later.",

        "auth/network-request-failed":
            "Network error. Check your internet connection.",

        "auth/operation-not-allowed":
            "Email and Password authentication is not enabled.",

        "permission-denied":
            "Firestore permission denied. Check your security rules."
    };

    return errors[error.code] ||
        "An error occurred. Please try again. Error: " +
        (error.code || "unknown");
}


// ========================================
// 5. SWITCH LOGIN AND REGISTER
// ========================================

function setMode(nextMode) {

    mode = nextMode;

    const registering = mode === "register";

    nameGroup.hidden = !registering;

    studentName.required = registering;

    passwordInput.autocomplete =
        registering ? "new-password" : "current-password";

    submitButton.textContent =
        registering ? "Create student account" : "Log in";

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

    showMessage("");
}


loginTab.addEventListener("click", function () {
    setMode("login");
});


registerTab.addEventListener("click", function () {
    setMode("register");
});


// ========================================
// 6. BUTTON LOADING STATE
// ========================================

function setBusy(value) {

    busy = value;

    submitButton.disabled = value;

    submitButton.textContent = value
        ? "Please wait..."
        : (
            mode === "register"
                ? "Create student account"
                : "Log in"
        );
}


// ========================================
// 7. STUDENT REGISTRATION AND LOGIN
// ========================================

authForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (busy) return;

    const email = emailInput.value.trim().toLowerCase();

    const password = passwordInput.value;

    const name = studentName.value.trim();


    // Validate student name

    if (mode === "register" && name.length < 2) {

        showMessage("Please enter your full name.");

        return;
    }


    setBusy(true);

    authActionInProgress = true;

    showMessage("");


    try {

        // =================================
        // STUDENT REGISTRATION
        // =================================

        if (mode === "register") {

            // Create Firebase account

            const credential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            const user = credential.user;


            // Save student's display name

            await updateProfile(user, {
                displayName: name
            });


            // Create student profile in Firestore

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


            // Send verification email

            await sendEmailVerification(user);


            // Log out until email is verified

            await signOut(auth);


            authForm.reset();

            setMode("login");

            showMessage(
                "Account created successfully! Check your email and verify your address before logging in.",
                "success"
            );

        }


        // =================================
        // STUDENT LOGIN
        // =================================

        else {

            const credential =
                await signInWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            const user = credential.user;


            // Require verified email

            if (!user.emailVerified) {

                await sendEmailVerification(user);

                await signOut(auth);

                showMessage(
                    "Please verify your email first. We have sent you another verification link."
                );

                return;
            }


            // Load student dashboard

            await showStudentDashboard(user);

        }


    } catch (error) {

        console.error("4UE Authentication Error:", error);

        showMessage(firebaseMessage(error));


        // Avoid leaving a partially registered account signed in

        if (mode === "register" && auth.currentUser) {

            try {
                await signOut(auth);
            } catch (logoutError) {
                console.error(logoutError);
            }
        }

    } finally {

        authActionInProgress = false;

        setBusy(false);

    }

});


// ========================================
// 8. STUDENT DASHBOARD
// ========================================

async function showStudentDashboard(user) {

    const profileRef = doc(db, "users", user.uid);

    const profileSnapshot = await getDoc(profileRef);


    if (!profileSnapshot.exists()) {

        showMessage(
            "Student profile not found. Please contact the administrator."
        );

        await signOut(auth);

        return;
    }


    const profile = profileSnapshot.data();


    // Only student accounts can access this dashboard

    if (profile.role !== "student") {

        showMessage("This account does not have student access.");

        await signOut(auth);

        return;
    }


    welcomeStudent.textContent =
        "Welcome, " +
        (profile.displayName || user.displayName || "Student") +
        "!";

    studentEmail.textContent = user.email || "";


    authPanel.hidden = true;

    studentDashboard.hidden = false;

}


// ========================================
// 9. FORGOT PASSWORD
// ========================================

forgotPassword.addEventListener("click", async function () {

    const email = emailInput.value.trim().toLowerCase();


    if (!email) {

        showMessage(
            "Enter your email address first."
        );

        emailInput.focus();

        return;
    }


    try {

        await sendPasswordResetEmail(auth, email);

        showMessage(
            "If an account exists for this email, a password reset link has been sent.",
            "success"
        );

    } catch (error) {

        showMessage(firebaseMessage(error));

    }

});


// ========================================
// 10. STUDENT LOGOUT
// ========================================

logoutButton.addEventListener("click", async function () {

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

});


// ========================================
// 11. CHECK AUTHENTICATION STATUS
// ========================================

onAuthStateChanged(auth, async function (user) {

    if (authActionInProgress) return;

    if (!user) {

        studentDashboard.hidden = true;

        authPanel.hidden = false;

        return;
    }


    // Do not display the dashboard to unverified users

    if (!user.emailVerified) {

        try {
            await signOut(auth);
        } catch (error) {
            console.error(error);
        }

        return;
    }


    try {

        await showStudentDashboard(user);

    } catch (error) {

        console.error(
            "Could not load student profile:",
            error
        );

        showMessage(firebaseMessage(error));

    }

});


// ========================================
// END OF 4UE AUTHENTICATION
// ========================================
