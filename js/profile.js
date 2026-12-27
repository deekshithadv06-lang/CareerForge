
import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged,
    updateProfile,
    signOut
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";

import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";


/* =========================================================
   CAREERFORGE - PROFILE MANAGEMENT
   ========================================================= */

const $ = (id) => document.getElementById(id);

const profileForm = $("profileForm");
const skillInput = $("skillInput");
const addSkillBtn = $("addSkillBtn");
const skillsContainer = $("skillsContainer");
const profileMessage = $("profileMessage");

let currentUser = null;
let userSkills = [];
let profileData = {};


/* =========================================================
   MESSAGE
   ========================================================= */

function showMessage(message, success = true) {

    if (!profileMessage) return;

    profileMessage.textContent = message;

    profileMessage.style.color = success
        ? "#15803d"
        : "#dc2626";

}


/* =========================================================
   FIRESTORE SAVE
   ========================================================= */

async function saveToFirestore(data) {

    if (!currentUser) {
        throw new Error("Please log in again.");
    }

    await setDoc(
        doc(db, "users", currentUser.uid),
        {
            ...data,
            email: currentUser.email || "",
            updatedAt: serverTimestamp()
        },
        { merge: true }
    );

}


/* =========================================================
   LOAD USER PROFILE
   ========================================================= */

async function loadProfile(user) {

    currentUser = user;

    try {

        const userRef = doc(db, "users", user.uid);

        const snapshot = await getDoc(userRef);

        profileData = snapshot.exists()
            ? snapshot.data()
            : {};

        const name =
            profileData.fullName ||
            user.displayName ||
            "";

        $("profileName").value = name;
        $("profileEmail").value = user.email || "";

        $("profileCourse").value =
            profileData.course || "";

        $("profileYear").value =
            profileData.year || "";

        $("profileLocation").value =
            profileData.location || "";

        $("profileRole").value =
            profileData.targetRole || "";

        $("preferredJobType").value =
            profileData.preferredJobType || "";

        $("preferredWorkMode").value =
            profileData.preferredWorkMode || "";

        userSkills = Array.isArray(profileData.skills)
            ? [...profileData.skills]
            : [];

        updateProfileDisplay();
        renderSkills();
        updateCompletion();

    } catch (error) {

        console.error("Profile loading error:", error);

        showMessage(
            "Unable to load profile details. Please refresh.",
            false
        );

    }

}


/* =========================================================
   UPDATE PROFILE DISPLAY
   ========================================================= */

function updateProfileDisplay() {

    const name =
        $("profileName").value.trim() ||
        currentUser?.displayName ||
        "Student";

    const email =
        currentUser?.email ||
        "Email unavailable";

    const course =
        $("profileCourse").value ||
        "Not added";

    const year =
        $("profileYear").value ||
        "Not added";

    $("profileDisplayName").textContent = name;
    $("profileDisplayEmail").textContent = email;

    $("profileAvatar").textContent =
        name.charAt(0).toUpperCase();

    $("navProfileAvatar").textContent =
        name.charAt(0).toUpperCase();

    $("navUserName").textContent = name;

    $("profileCourseBadge").textContent =
        course === "Not added" ? "Student" : course;

    $("sideCourse").textContent = course;
    $("sideYear").textContent = year;

}


/* =========================================================
   SAVE PERSONAL INFORMATION
   ========================================================= */

profileForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!currentUser) return;

    const button = profileForm.querySelector(
        'button[type="submit"]'
    );

    const fullName = $("profileName").value.trim();
    const course = $("profileCourse").value;
    const year = $("profileYear").value;
    const location = $("profileLocation").value.trim();
    const targetRole = $("profileRole").value.trim();

    if (!fullName) {

        showMessage("Please enter your full name.", false);
        return;

    }

    button.disabled = true;
    button.textContent = "Saving...";

    try {

        await updateProfile(currentUser, {
            displayName: fullName
        });

        const data = {

            fullName,
            course,
            year,
            location,
            targetRole,

            preferredJobType:
                $("preferredJobType").value,

            preferredWorkMode:
                $("preferredWorkMode").value,

            skills: userSkills

        };

        await saveToFirestore(data);

        profileData = {
            ...profileData,
            ...data
        };

        updateProfileDisplay();
        updateCompletion();

        showMessage("Profile saved successfully!");

    } catch (error) {

        console.error("Profile saving error:", error);

        showMessage(
            "Unable to save profile. Check your internet connection and Firestore permissions.",
            false
        );

    } finally {

        button.disabled = false;
        button.textContent = "Save Profile";

    }

});


/* =========================================================
   SAVE CAREER PREFERENCES
   ========================================================= */

async function savePreferences() {

    if (!currentUser) return;

    const data = {

        preferredJobType:
            $("preferredJobType").value,

        preferredWorkMode:
            $("preferredWorkMode").value

    };

    try {

        await saveToFirestore(data);

        profileData = {
            ...profileData,
            ...data
        };

        updateCompletion();

    } catch (error) {

        console.error("Preference saving error:", error);

        showMessage(
            "Could not save job preferences.",
            false
        );

    }

}

$("preferredJobType").addEventListener(
    "change",
    savePreferences
);

$("preferredWorkMode").addEventListener(
    "change",
    savePreferences
);


/* =========================================================
   ADD SKILL
   ========================================================= */

async function addSkill() {

    if (!currentUser) return;

    const skill = skillInput.value.trim();

    if (!skill) {

        showMessage("Please enter a skill.", false);
        return;

    }

    const alreadyExists = userSkills.some(
        item => item.toLowerCase() === skill.toLowerCase()
    );

    if (alreadyExists) {

        showMessage("This skill is already added.", false);
        return;

    }

    userSkills.push(skill);

    try {

        await saveToFirestore({
            skills: userSkills
        });

        profileData.skills = [...userSkills];

        skillInput.value = "";

        renderSkills();
        updateCompletion();

        showMessage("Skill added successfully!");

    } catch (error) {

        userSkills.pop();

        console.error("Skill saving error:", error);

        showMessage(
            "Unable to save skill.",
            false
        );

    }

}

addSkillBtn.addEventListener("click", addSkill);

skillInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {

        event.preventDefault();
        addSkill();

    }

});


/* =========================================================
   DISPLAY SKILLS
   ========================================================= */

function renderSkills() {

    skillsContainer.replaceChildren();

    if (userSkills.length === 0) {

        const message = document.createElement("p");

        message.textContent = "No skills added yet.";

        message.style.color = "#6b7280";

        skillsContainer.appendChild(message);

        return;

    }

    userSkills.forEach((skill, index) => {

        const tag = document.createElement("div");

        tag.className = "skill-tag";

        const name = document.createElement("span");

        name.textContent = skill;

        const removeButton = document.createElement("button");

        removeButton.type = "button";
        removeButton.textContent = "×";
        removeButton.setAttribute(
            "aria-label",
            `Remove ${skill}`
        );

        removeButton.addEventListener("click", () => {
            removeSkill(index);
        });

        tag.append(name, removeButton);

        skillsContainer.appendChild(tag);

    });

}


/* =========================================================
   REMOVE SKILL
   ========================================================= */

async function removeSkill(index) {

    const removedSkill = userSkills[index];

    userSkills.splice(index, 1);

    try {

        await saveToFirestore({
            skills: userSkills
        });

        profileData.skills = [...userSkills];

        renderSkills();
        updateCompletion();

        showMessage("Skill removed successfully!");

    } catch (error) {

        userSkills.splice(index, 0, removedSkill);

        console.error("Skill removal error:", error);

        renderSkills();

        showMessage(
            "Unable to remove skill.",
            false
        );

    }

}


/* =========================================================
   PROFILE COMPLETION
   ========================================================= */

function updateCompletion() {

    const fields = [

        $("profileName").value.trim(),
        $("profileCourse").value,
        $("profileYear").value,
        $("profileLocation").value.trim(),
        $("profileRole").value.trim(),
        $("preferredJobType").value,
        $("preferredWorkMode").value,
        userSkills.length > 0

    ];

    const completed = fields.filter(Boolean).length;

    const percentage = Math.round(
        (completed / fields.length) * 100
    );

    $("profileCompletion").textContent =
        percentage + "%";

    $("profileCompletionBar").style.width =
        percentage + "%";

    $("profileCompletionText").textContent =
        percentage === 100
            ? "Your profile is complete!"
            : "Complete your details and skills to improve your profile.";

}


/* =========================================================
   LIVE PROFILE DISPLAY
   ========================================================= */

[
    "profileName",
    "profileCourse",
    "profileYear",
    "profileLocation",
    "profileRole"
].forEach(id => {

    $(id).addEventListener("input", () => {

        updateProfileDisplay();
        updateCompletion();

    });

});


/* =========================================================
   LOGOUT
   ========================================================= */

$("logoutBtn").addEventListener("click", async () => {

    try {

        await signOut(auth);

        window.location.href = "../login.html";

    } catch (error) {

        console.error("Logout error:", error);

        showMessage("Unable to log out.", false);

    }

});


/* =========================================================
   AUTHENTICATION CHECK
   ========================================================= */

onAuthStateChanged(auth, async (user) => {

    if (!user) {

        window.location.replace("../login.html");
        return;

    }

    await loadProfile(user);

});
