
/* =========================================================
   CareerForge - USER DASHBOARD
========================================================= */

import { auth } from "./firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";


/* =========================================================
   ELEMENTS
========================================================= */

const welcomeHeading = document.getElementById("welcomeHeading");
const logoutButton = document.getElementById("logoutButton");

const jobsAvailableCount = document.getElementById("jobsAvailableCount");
const applicationsCount = document.getElementById("applicationsCount");
const mockInterviewsCount = document.getElementById("mockInterviewsCount");
const readinessCount = document.getElementById("readinessCount");


/* =========================================================
   USER AUTHENTICATION
========================================================= */

onAuthStateChanged(auth, function (user) {

    if (user) {

        const displayName =
            user.displayName ||
            (user.email ? user.email.split("@")[0] : "Student");

        if (welcomeHeading) {
            welcomeHeading.textContent =
                `Welcome back, ${displayName}`;
        }

    } else {

        window.location.href = "login.html";

    }

});


/* =========================================================
   LOGOUT
========================================================= */

if (logoutButton) {

    logoutButton.addEventListener("click", async function () {

        try {

            await signOut(auth);
            window.location.href = "login.html";

        } catch (error) {

            console.error("Logout error:", error);
            alert("Unable to logout. Please try again.");

        }

    });

}


/* =========================================================
   LOAD AVAILABLE JOB COUNT
========================================================= */

async function loadAvailableJobs() {

    if (!jobsAvailableCount) return;

    jobsAvailableCount.textContent = "Loading...";

    try {

        const cachedCount =
            sessionStorage.getItem("careerforgeJobCount");

        const cachedTime =
            sessionStorage.getItem("careerforgeJobCountTime");

        const currentTime = Date.now();

        // Reuse the job count for 10 minutes
        if (
            cachedCount !== null &&
            cachedTime !== null &&
            currentTime - Number(cachedTime) < 10 * 60 * 1000
        ) {

            jobsAvailableCount.textContent = cachedCount;
            return;

        }

        const response = await fetch(
            "/.netlify/functions/jobs?query=software%20developer&location=India&num_pages=1"
        );

        const data = await response.json();

        if (!response.ok || data.success === false) {
            throw new Error(data.error || "Unable to load jobs.");
        }

        const jobs = Array.isArray(data.jobs)
            ? data.jobs
            : [];

        const totalJobs = jobs.length;

        jobsAvailableCount.textContent = totalJobs;

        sessionStorage.setItem(
            "careerforgeJobCount",
            String(totalJobs)
        );

        sessionStorage.setItem(
            "careerforgeJobCountTime",
            String(currentTime)
        );

    } catch (error) {

        console.error("Dashboard job count error:", error);
        jobsAvailableCount.textContent = "Unavailable";

    }

}


/* =========================================================
   LOAD SAVED JOB COUNT
========================================================= */

function loadSavedJobsCount() {

    if (!applicationsCount) return;

    try {

        const savedJobs = JSON.parse(
            localStorage.getItem("careerforgeSavedJobs") || "[]"
        );

        applicationsCount.textContent =
            Array.isArray(savedJobs) ? savedJobs.length : 0;

    } catch (error) {

        console.error("Saved jobs error:", error);
        applicationsCount.textContent = "0";

    }

}


/* =========================================================
   LOAD MOCK INTERVIEW COUNT AND READINESS
========================================================= */

function loadMockInterviewStats() {

    if (!mockInterviewsCount || !readinessCount) return;

    try {

        const history = JSON.parse(
            localStorage.getItem("careerforgeMockResults") || "[]"
        );

        if (!Array.isArray(history) || history.length === 0) {

            mockInterviewsCount.textContent = "0";
            readinessCount.textContent = "0%";
            return;

        }

        // Count completed mock interviews
        mockInterviewsCount.textContent = history.length;

        // Calculate average score across completed attempts
        const validResults = history.filter(function (result) {
            return (
                typeof result.percentage === "number" &&
                Number.isFinite(result.percentage)
            );
        });

        if (validResults.length === 0) {

            readinessCount.textContent = "0%";
            return;

        }

        const totalPercentage = validResults.reduce(
            function (total, result) {
                return total + result.percentage;
            },
            0
        );

        const averageReadiness = Math.round(
            totalPercentage / validResults.length
        );

        readinessCount.textContent = averageReadiness + "%";

    } catch (error) {

        console.error("Mock interview statistics error:", error);

        mockInterviewsCount.textContent = "0";
        readinessCount.textContent = "0%";

    }

}


/* =========================================================
   INITIALIZE DASHBOARD
========================================================= */

loadAvailableJobs();
loadSavedJobsCount();
loadMockInterviewStats();
