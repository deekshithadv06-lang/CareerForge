
/* =========================================
   CAREERFORGE - SUPPORT & FEEDBACK JAVASCRIPT
   ========================================= */

import { auth, db } from "./firebase-config.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-auth.js";

import {
    addDoc,
    collection,
    getDocs,
    query,
    orderBy,
    limit,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js";


/* =========================================
   ELEMENTS
   ========================================= */

const form = document.getElementById("reviewForm");
const stars = document.querySelectorAll(".star");

const ratingText = document.getElementById("ratingText");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitReview");

const reviewsList = document.getElementById("reviewsList");

const categoryInput = document.getElementById("category");
const commentInput = document.getElementById("comment");


/* =========================================
   VARIABLES
   ========================================= */

let selectedRating = 0;
let currentUser = null;
let authReady = false;

const ratingLabels = {
    1: "1 star — Poor",
    2: "2 stars — Fair",
    3: "3 stars — Good",
    4: "4 stars — Very good",
    5: "5 stars — Excellent"
};


/* =========================================
   MESSAGE FUNCTION
   ========================================= */

function showMessage(message, isError = false) {

    formMessage.textContent = message;

    formMessage.style.color = isError
        ? "#b42318"
        : "#167447";
}


/* =========================================
   STAR RATING
   ========================================= */

function updateStars() {

    stars.forEach((star) => {

        const value = Number(star.dataset.rating);

        star.classList.toggle(
            "active",
            value <= selectedRating
        );

        star.setAttribute(
            "aria-pressed",
            String(value === selectedRating)
        );

    });

    ratingText.textContent = selectedRating
        ? ratingLabels[selectedRating]
        : "Select 1 to 5 stars";
}


stars.forEach((star) => {

    star.addEventListener("click", () => {

        selectedRating = Number(star.dataset.rating);

        updateStars();

    });

});


/* =========================================
   DATE FORMAT
   ========================================= */

function safeDate(timestamp) {

    if (
        !timestamp ||
        typeof timestamp.toDate !== "function"
    ) {
        return "Recently submitted";
    }

    return timestamp.toDate().toLocaleDateString();

}


/* =========================================
   DISPLAY REVIEW
   ========================================= */

function renderReview(review) {

    const card = document.createElement("article");

    card.className = "review-item";


    const heading = document.createElement("h3");

    heading.textContent =
        review.category || "CareerForge Review";


    const starLine = document.createElement("div");

    starLine.className = "review-stars";

    const rating = Math.max(
        0,
        Math.min(5, Number(review.rating) || 0)
    );

    starLine.textContent = "★".repeat(rating);


    const meta = document.createElement("p");

    meta.className = "review-meta";

    meta.textContent =
        `${review.email || "CareerForge user"} • ${safeDate(review.createdAt)}`;


    const comment = document.createElement("p");

    comment.className = "review-comment";

    comment.textContent = review.comment || "";


    card.append(
        heading,
        starLine,
        meta,
        comment
    );

    return card;

}


/* =========================================
   LOAD RECENT REVIEWS
   ========================================= */

async function loadReviews() {

    reviewsList.replaceChildren();

    try {

        const reviewsQuery = query(
            collection(db, "reviews"),
            orderBy("createdAt", "desc"),
            limit(20)
        );

        const snapshot = await getDocs(reviewsQuery);


        if (snapshot.empty) {

            const empty = document.createElement("p");

            empty.className = "muted";

            empty.textContent =
                "No reviews yet. Be the first to share your feedback!";

            reviewsList.appendChild(empty);

            return;
        }


        snapshot.forEach((reviewDoc) => {

            reviewsList.appendChild(
                renderReview(reviewDoc.data())
            );

        });

    } catch (error) {

        console.error("Could not load reviews:", error);

        reviewsList.textContent =
            "Reviews could not be loaded. Check your Firestore permissions.";

    }

}


/* =========================================
   FIREBASE AUTHENTICATION
   ========================================= */

submitButton.disabled = true;

onAuthStateChanged(auth, async (user) => {

    currentUser = user;
    authReady = true;

    if (!user) {

        submitButton.disabled = true;

        showMessage(
            "Please log in to submit your rating and feedback.",
            true
        );

    } else {

        submitButton.disabled = false;

        showMessage(
            "You can now share your rating and feedback."
        );

    }

    // Reviews can be viewed without logging in.
    await loadReviews();

});


/* =========================================
   SUBMIT FEEDBACK
   ========================================= */

form.addEventListener("submit", async (event) => {

    event.preventDefault();


    if (!authReady) {

        showMessage(
            "Please wait while your login is being verified.",
            true
        );

        return;
    }


    if (!currentUser) {

        showMessage(
            "Please log in before submitting a review.",
            true
        );

        return;
    }


    if (selectedRating < 1 || selectedRating > 5) {

        showMessage(
            "Please select a rating from 1 to 5 stars.",
            true
        );

        return;
    }


    const category = categoryInput.value;

    const comment = commentInput.value.trim();


    if (!category || !comment) {

        showMessage(
            "Please select a category and enter your feedback.",
            true
        );

        return;
    }


    if (comment.length > 1000) {

        showMessage(
            "Your feedback must be under 1000 characters.",
            true
        );

        return;
    }


    submitButton.disabled = true;

    submitButton.textContent = "Submitting...";


    try {

        await addDoc(collection(db, "reviews"), {

            uid: currentUser.uid,

            email: currentUser.email || "",

            rating: selectedRating,

            category: category,

            comment: comment,

            createdAt: serverTimestamp()

        });


        showMessage(
            "Thank you! Your rating and feedback have been submitted successfully."
        );


        // Reset form
        form.reset();

        selectedRating = 0;

        updateStars();


        // Reload recent reviews
        await loadReviews();


    } catch (error) {

        console.error(
            "Review submission failed:",
            error
        );

        showMessage(
            "Could not submit your feedback. Check your internet connection and Firestore rules.",
            true
        );

    } finally {

        submitButton.disabled = !currentUser;

        submitButton.textContent = "Submit Feedback";

    }

});


/* =========================================
   INITIAL STAR DISPLAY
   ========================================= */

updateStars();
