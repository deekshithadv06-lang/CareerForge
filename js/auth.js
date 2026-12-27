import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    sendPasswordResetEmail,
    signOut
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";

import {
    doc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";

import { auth, db } from "./firebase-config.js";


// ===============================
// SHOW PASSWORD
// ===============================

const showPassword = document.getElementById("showPassword");

if (showPassword) {
    showPassword.addEventListener("change", function () {

        const password = document.getElementById("password");
        const confirmPassword = document.getElementById("confirmPassword");

        const type = this.checked ? "text" : "password";

        if (password) {
            password.type = type;
        }

        if (confirmPassword) {
            confirmPassword.type = type;
        }
    });
}


// ===============================
// REGISTER
// ===============================

const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const confirmPassword = document.getElementById("confirmPassword").value;
        const course = document.getElementById("course").value;
        const academicYear = document.getElementById("academicYear").value;
        const terms = document.getElementById("terms").checked;

        const button = registerForm.querySelector(
            "button[type='submit']"
        );

        const message = document.getElementById("registerMessage");


        // Clear previous message
        if (message) {
            message.textContent = "";
            message.className = "register-message";
        }


        // Validation
        if (
            !email ||
            !password ||
            !confirmPassword ||
            !course ||
            !academicYear
        ) {

            if (message) {
                message.textContent =
                    "Please fill in all required fields.";

                message.classList.add("show", "error");
            }

            return;
        }


        if (password.length < 6) {

            if (message) {
                message.textContent =
                    "Password must contain at least 6 characters.";

                message.classList.add("show", "error");
            }

            return;
        }


        if (password !== confirmPassword) {

            if (message) {
                message.textContent =
                    "Passwords do not match.";

                message.classList.add("show", "error");
            }

            return;
        }


        if (!terms) {

            if (message) {
                message.textContent =
                    "Please agree to the Terms & Conditions and Privacy Policy.";

                message.classList.add("show", "error");
            }

            return;
        }


        // Disable button
        if (button) {
            button.disabled = true;

            const buttonText =
                button.querySelector("span");

            if (buttonText) {
                buttonText.textContent =
                    "Creating Account...";
            }
        }


        try {

            // Create Firebase Authentication account
            const userCredential =
                await createUserWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

            const user = userCredential.user;


            // Save user information in Firestore
            await setDoc(
                doc(db, "users", user.uid),
                {
                    email: email,
                    course: course,
                    academicYear: academicYear,
                    createdAt: serverTimestamp()
                }
            );


            // SUCCESS
            alert("Account created successfully!");


            // Go to dashboard
            window.location.href =
                "dashboard.html";


        } catch (error) {

            console.error(
                "Registration error:",
                error
            );


            let errorMessage =
                "Unable to create account.";


            if (
                error.code ===
                "auth/email-already-in-use"
            ) {

                errorMessage =
                    "This email is already registered. Please sign in instead.";

            } else if (
                error.code ===
                "auth/invalid-email"
            ) {

                errorMessage =
                    "Please enter a valid email address.";

            } else if (
                error.code ===
                "auth/weak-password"
            ) {

                errorMessage =
                    "Password is too weak. Use at least 6 characters.";

            } else if (
                error.code ===
                "auth/network-request-failed"
            ) {

                errorMessage =
                    "Network error. Please check your internet connection.";

            } else if (
                error.code ===
                "permission-denied"
            ) {

                errorMessage =
                    "Firestore permission denied. Please check Firebase Rules.";

            } else if (error.message) {

                errorMessage =
                    error.message;
            }


            if (message) {

                message.textContent =
                    errorMessage;

                message.classList.add(
                    "show",
                    "error"
                );
            }


            if (button) {

                button.disabled = false;

                const buttonText =
                    button.querySelector("span");

                if (buttonText) {
                    buttonText.textContent =
                        "Create Account";
                }
            }
        }
    });
}


// ===============================
// LOGIN
// ===============================

const loginForm =
    document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const email =
                document.getElementById("email").value.trim();

            const password =
                document.getElementById("password").value;

            const button =
                loginForm.querySelector(
                    "button[type='submit']"
                );

            const message =
                document.getElementById("loginMessage");


            if (message) {
                message.textContent = "";
                message.className =
                    "login-message";
            }


            if (!email || !password) {

                if (message) {
                    message.textContent =
                        "Please enter your email and password.";

                    message.classList.add(
                        "show",
                        "error"
                    );
                }

                return;
            }


            if (button) {

                button.disabled = true;

                const buttonText =
                    button.querySelector("span");

                if (buttonText) {
                    buttonText.textContent =
                        "Signing In...";
                }
            }


            try {

                await signInWithEmailAndPassword(
                    auth,
                    email,
                    password
                );

                window.location.href =
                    "dashboard.html";


            } catch (error) {

                console.error(
                    "Login error:",
                    error
                );


                let errorMessage =
                    "Unable to sign in.";


                if (
                    error.code ===
                    "auth/invalid-credential" ||
                    error.code ===
                    "auth/wrong-password" ||
                    error.code ===
                    "auth/user-not-found"
                ) {

                    errorMessage =
                        "Incorrect email or password.";

                } else if (
                    error.code ===
                    "auth/invalid-email"
                ) {

                    errorMessage =
                        "Please enter a valid email address.";

                } else if (
                    error.code ===
                    "auth/network-request-failed"
                ) {

                    errorMessage =
                        "Network error. Please check your internet connection.";

                } else if (error.message) {

                    errorMessage =
                        error.message;
                }


                if (message) {

                    message.textContent =
                        errorMessage;

                    message.classList.add(
                        "show",
                        "error"
                    );
                }


                if (button) {

                    button.disabled = false;

                    const buttonText =
                        button.querySelector("span");

                    if (buttonText) {
                        buttonText.textContent =
                            "Sign In";
                    }
                }
            }
        }
    );
}


// ===============================
// FORGOT PASSWORD
// ===============================

const forgotPassword =
    document.getElementById("forgotPassword");

if (forgotPassword) {

    forgotPassword.addEventListener(
        "click",
        async function () {

            const email =
                document.getElementById("email").value.trim();

            const message =
                document.getElementById("loginMessage");


            if (!email) {

                if (message) {

                    message.textContent =
                        "Enter your email address first.";

                    message.className =
                        "login-message show error";
                }

                return;
            }


            try {

                await sendPasswordResetEmail(
                    auth,
                    email
                );


                if (message) {

                    message.textContent =
                        "Password reset email sent. Check your inbox.";

                    message.className =
                        "login-message show success";
                }


            } catch (error) {

                console.error(
                    "Password reset error:",
                    error
                );


                if (message) {

                    message.textContent =
                        "Unable to send password reset email.";

                    message.className =
                        "login-message show error";
                }
            }
        }
    );
}


// ===============================
// LOGOUT
// ===============================

const logoutButton =
    document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener(
        "click",
        async function () {

            try {

                await signOut(auth);

                window.location.href =
                    "login.html";

            } catch (error) {

                console.error(
                    "Logout error:",
                    error
                );
            }
        }
    );
}