
/* =========================================
   GARMAMA SCHOOL PORTAL
   JavaScript Application
   ========================================= */

// 1. SELECT HTML ELEMENTS

const loginForm = document.getElementById("loginForm");
const roleInput = document.getElementById("role");
const userIdInput = document.getElementById("userId");
const passwordInput = document.getElementById("password");
const message = document.getElementById("message");

// 2. DEMO ACCOUNTS
// These are temporary testing accounts only.
// Never use real student passwords here.

const demoAccounts = [
    {
        id: "STU001",
        password: "student123",
        role: "student",
        name: "Demo Student",
        grade: "Grade 9"
    },
    {
        id: "TCH001",
        password: "teacher123",
        role: "teacher",
        name: "Demo Teacher",
        subject: "Mathematics"
    }
];

// 3. DISPLAY MESSAGE

function showMessage(text, type) {

    if (!message) return;

    message.textContent = text;

    message.style.color =
        type === "success" ? "green" : "red";
}

// 4. LOGIN SYSTEM

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const role = roleInput.value.trim();
        const userId = userIdInput.value.trim();
        const password = passwordInput.value;

        // Validate empty fields

        if (!role || !userId || !password) {

            showMessage(
                "Please complete all fields.",
                "error"
            );

            return;
        }

        // Find demo account

        const account = demoAccounts.find(function(user) {

            return (
                user.id === userId &&
                user.password === password &&
                user.role === role
            );

        });

        // Check account

        if (!account) {

            showMessage(
                "Invalid login details. Please try again.",
                "error"
            );

            return;
        }

        // Save temporary demo profile

        sessionStorage.setItem(
            "garmamaUser",
            JSON.stringify({
                id: account.id,
                name: account.name,
                role: account.role,
                grade: account.grade || "",
                subject: account.subject || ""
            })
        );

        showMessage(
            "Login successful! Opening dashboard...",
            "success"
        );

        // Redirect according to role

        setTimeout(function() {

            if (account.role === "student") {

                window.location.href =
                    "student-dashboard.html";

            } else if (account.role === "teacher") {

                window.location.href =
                    "teacher-dashboard.html";

            }

        }, 1000);

    });

}

// 5. CHECK USER SESSION

function getCurrentUser() {

    const savedUser = sessionStorage.getItem(
        "garmamaUser"
    );

    if (!savedUser) return null;

    try {
        return JSON.parse(savedUser);
    } catch (error) {
        return null;
    }
}

// 6. PROTECT DASHBOARD PAGES

function protectDashboard(requiredRole) {

    const user = getCurrentUser();

    if (!user || user.role !== requiredRole) {

        window.location.replace("index.html");

        return null;
    }

    return user;
}

// 7. STUDENT DASHBOARD

if (
    window.location.pathname.endsWith(
        "student-dashboard.html"
    )
) {

    const student = protectDashboard("student");

    if (student) {

        const profile = document.querySelector(
            ".login-card"
        );

        if (profile) {

            const paragraphs = profile.querySelectorAll("p");

            if (paragraphs.length >= 3) {

                paragraphs[0].textContent =
                    "Student Name: " + student.name;

                paragraphs[1].textContent =
                    "Student ID: " + student.id;

                paragraphs[2].textContent =
                    "Grade: " + student.grade;

            }

        }

    }

}

// 8. TEACHER DASHBOARD

if (
    window.location.pathname.endsWith(
        "teacher-dashboard.html"
    )
) {

    const teacher = protectDashboard("teacher");

    if (teacher) {

        const profile = document.querySelector(
            ".login-card"
        );

        if (profile) {

            const paragraphs = profile.querySelectorAll("p");

            if (paragraphs.length >= 2) {

                paragraphs[0].textContent =
                    "Teacher Name: " + teacher.name;

                paragraphs[1].textContent =
                    "Teacher ID: " + teacher.id;

            }

        }

    }

}

// 9. LOGOUT FUNCTION

function logout() {

    sessionStorage.removeItem("garmamaUser");

    window.location.href = "index.html";

}

// 10. CONNECT LOGOUT LINKS

const logoutLinks = document.querySelectorAll(
    'a[href="index.html"]'
);

logoutLinks.forEach(function(link) {

    if (link.textContent.trim() === "Logout") {

        link.addEventListener("click", function(event) {

            event.preventDefault();

            logout();

        });

    }

});

