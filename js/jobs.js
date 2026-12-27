
/* =========================================================
   CAREERFORGE - REAL-TIME JOB VACANCIES
   Frontend File: js/jobs.js
   Features:
   1. Search real job vacancies using Netlify Function
   2. Display job details
   3. Save jobs using localStorage
   4. Display Saved Jobs
   5. Remove saved jobs
   6. Update saved job count
========================================================= */


/* =========================================================
   1. HTML ELEMENTS
========================================================= */

const jobSearchForm =
    document.getElementById("jobSearchForm");

const jobKeyword =
    document.getElementById("jobSkills") ||
    document.getElementById("jobKeyword");

const jobLocation =
    document.getElementById("jobLocation");

const jobType =
    document.getElementById("jobType");

const jobsContainer =
    document.getElementById("jobsContainer");

const jobResultCount =
    document.getElementById("jobResultCount");

const refreshJobsButton =
    document.getElementById("refreshJobsBtn") ||
    document.getElementById("refreshJobs");

const savedJobsSection =
    document.getElementById("savedJobs");

const savedJobsContainer =
    document.getElementById("savedJobsContainer");

const savedJobsCount =
    document.getElementById("savedJobsCount");


/* =========================================================
   2. CONSTANTS AND STATE
========================================================= */

const SAVED_JOBS_KEY = "careerforgeSavedJobs";

let currentJobs = [];
let isSearching = false;


/* =========================================================
   3. INITIALIZE PAGE
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    if (jobsContainer) {
        showInitialMessage();
    }

    displaySavedJobs();

    // Scroll to Saved Jobs when opened from dashboard.
    if (window.location.hash === "#savedJobs") {
        setTimeout(function () {
            if (savedJobsSection) {
                savedJobsSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        }, 300);
    }

});


/* =========================================================
   4. INITIAL MESSAGE
========================================================= */

function showInitialMessage() {

    if (!jobsContainer) return;

    jobsContainer.innerHTML = `
        <div class="jobs-empty-state">

            <div class="empty-icon">💼</div>

            <h3>Find Your Next Opportunity</h3>

            <p>
                Enter a skill, job role or keyword and
                search for real job vacancies.
            </p>

        </div>
    `;

    if (jobResultCount) {
        jobResultCount.textContent = "0 jobs";
    }
}


/* =========================================================
   5. SEARCH FORM
========================================================= */

if (jobSearchForm) {

    jobSearchForm.addEventListener("submit", function (event) {

        event.preventDefault();

        searchJobs();

    });

}


/* =========================================================
   6. REFRESH JOBS
========================================================= */

if (refreshJobsButton) {

    refreshJobsButton.addEventListener("click", function () {

        searchJobs();

    });

}


/* =========================================================
   7. SEARCH JOBS
========================================================= */

async function searchJobs() {

    if (isSearching) return;

    const keyword = jobKeyword
        ? jobKeyword.value.trim()
        : "";

    const location = jobLocation
        ? jobLocation.value.trim()
        : "";

    const type = jobType
        ? jobType.value.trim()
        : "";

    if (!keyword && !location && !type) {

        showJobMessage(
            "Enter a skill, job role or location to search for jobs."
        );

        return;
    }

    isSearching = true;

    setLoadingState(true);

    try {

        const queryParams = new URLSearchParams();

        if (keyword) {
            queryParams.set("query", keyword);
        }

        if (location) {
            queryParams.set("location", location);
        }

        if (type) {
            queryParams.set("job_type", type);
        }

        const response = await fetch(
            `/.netlify/functions/jobs?${queryParams.toString()}`
        );

        const data = await response.json().catch(function () {
            return {};
        });

        if (!response.ok || data.success === false) {

            const error = new Error(
                data.error ||
                `Unable to load job vacancies (HTTP ${response.status}).`
            );

            error.status = response.status;
            error.providerStatus = data.providerStatus;

            throw error;
        }

        currentJobs = Array.isArray(data.jobs)
            ? data.jobs
            : [];

        displayJobs(currentJobs);

    } catch (error) {

        console.error("Job search error:", error);

        if (
            error.status === 429 ||
            error.providerStatus === 429
        ) {

            showJobMessage(
                "The live job API usage limit may have been reached. Check your RapidAPI quota. Live vacancies will return when access is available again."
            );

        } else {

            showJobMessage(
                error.message ||
                "The live job service is temporarily unavailable. Please try again later."
            );

        }

    } finally {

        isSearching = false;

        setLoadingState(false);

    }
}


/* =========================================================
   8. DISPLAY JOBS
========================================================= */

function displayJobs(jobs) {

    if (!jobsContainer) return;

    if (!Array.isArray(jobs) || jobs.length === 0) {

        jobsContainer.innerHTML = `
            <div class="jobs-empty-state">

                <div class="empty-icon">🔎</div>

                <h3>No Jobs Found</h3>

                <p>
                    Try another skill, job role or location.
                </p>

            </div>
        `;

        if (jobResultCount) {
            jobResultCount.textContent = "0 jobs";
        }

        return;
    }

    if (jobResultCount) {

        jobResultCount.textContent =
            `${jobs.length} job${jobs.length === 1 ? "" : "s"}`;

    }

    jobsContainer.innerHTML = "";

    jobs.forEach(function (job) {

        const card = createJobCard(job);

        jobsContainer.appendChild(card);

    });

}


/* =========================================================
   9. CREATE JOB CARD
========================================================= */

function createJobCard(job) {

    const card = document.createElement("article");

    card.className = "job-card";

    const title = escapeHTML(
        job.title || "Job Position"
    );

    const company = escapeHTML(
        job.company_name || "Company"
    );

    const location = escapeHTML(
        job.location ||
        buildLocation(job) ||
        "Location not specified"
    );

    const description = escapeHTML(
        job.description ||
        "Job description not available."
    );

    const employmentType = escapeHTML(
        job.employment_type || "Not specified"
    );

    const postedDate = escapeHTML(
        formatPostedDate(
            job.job_posted_at_datetime ||
            job.posted_at
        )
    );

    const deadlineStatus = getDeadlineStatus(job);

    const rawApplyUrl =
        job.apply_url ||
        job.job_apply_link ||
        "";

    const safeApplyUrl = isSafeHttpUrl(rawApplyUrl)
        ? rawApplyUrl
        : "";

    const alreadySaved = isJobSaved(job);

    card.innerHTML = `

        <div class="job-card-top">

            <div>

                <span class="job-source-badge">
                    Real Vacancy
                </span>

                <h3>${title}</h3>

                <p class="job-company">
                    ${company}
                </p>

            </div>

        </div>


        <div class="job-details">

            <span>📍 ${location}</span>

            <span>💼 ${employmentType}</span>

            <span>🕒 ${postedDate}</span>

        </div>


        <p class="job-description">
            ${description}
        </p>


        <div class="job-status-row">

            <span class="${escapeAttribute(deadlineStatus.className)}">
                ${escapeHTML(deadlineStatus.text)}
            </span>

        </div>


        <div class="job-actions">

            ${
                safeApplyUrl
                    ? `
                        <a
                            href="${escapeAttribute(safeApplyUrl)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="primary-btn"
                        >
                            View &amp; Apply
                        </a>
                    `
                    : `
                        <span class="job-status job-status-neutral">
                            Application link unavailable
                        </span>
                    `
            }


            <button
                type="button"
                class="secondary-btn save-job-btn"
                ${alreadySaved ? "disabled" : ""}
            >
                ${alreadySaved ? "Saved ✓" : "Save Job"}
            </button>

        </div>

    `;


    const saveButton =
        card.querySelector(".save-job-btn");


    if (saveButton) {

        saveButton.addEventListener("click", function () {

            const result = saveJob(job);

            if (result === true) {

                saveButton.textContent = "Saved ✓";

                saveButton.disabled = true;

            } else if (result === false) {

                saveButton.textContent = "Already Saved";

                saveButton.disabled = true;

            }

        });

    }

    return card;

}


/* =========================================================
   10. BUILD LOCATION
========================================================= */

function buildLocation(job) {

    return [

        job.job_city,
        job.job_state,
        job.job_country

    ].filter(Boolean).join(", ");

}


/* =========================================================
   11. FORMAT POSTED DATE
========================================================= */

function formatPostedDate(dateValue) {

    if (!dateValue) {
        return "Date not available";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
        return "Date not available";
    }

    const days = Math.floor(

        (Date.now() - date.getTime()) /
        (1000 * 60 * 60 * 24)

    );

    if (days <= 0) {
        return "Posted today";
    }

    if (days === 1) {
        return "Posted yesterday";
    }

    if (days < 30) {
        return `Posted ${days} days ago`;
    }

    return `Posted on ${date.toLocaleDateString()}`;

}


/* =========================================================
   12. DEADLINE STATUS
========================================================= */

function getDeadlineStatus(job) {

    const deadline =
        job.job_apply_deadline ||
        job.application_deadline ||
        job.deadline;

    if (!deadline) {

        return {

            text: "Application status depends on employer",

            className: "job-status job-status-neutral"

        };

    }

    const deadlineDate = new Date(deadline);

    if (Number.isNaN(deadlineDate.getTime())) {

        return {

            text: "Application status unavailable",

            className: "job-status job-status-neutral"

        };

    }

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    deadlineDate.setHours(0, 0, 0, 0);

    if (deadlineDate < today) {

        return {

            text: "Expired",

            className: "job-status job-status-expired"

        };

    }

    return {

        text: `Apply before ${deadlineDate.toLocaleDateString()}`,

        className: "job-status job-status-active"

    };

}


/* =========================================================
   13. GET SAVED JOBS
========================================================= */

function getSavedJobs() {

    try {

        const storedJobs =
            localStorage.getItem(SAVED_JOBS_KEY);

        const savedJobs = storedJobs
            ? JSON.parse(storedJobs)
            : [];

        return Array.isArray(savedJobs)
            ? savedJobs
            : [];

    } catch (error) {

        console.error(
            "Could not read saved jobs:",
            error
        );

        return [];

    }

}


/* =========================================================
   14. GET JOB IDENTIFIER
========================================================= */

function getJobIdentifier(job) {

    if (!job) return "";

    return String(

        job.job_id ||
        job.id ||
        job.job_apply_link ||
        job.apply_url ||
        [
            job.company_name || "",
            job.title || "",
            job.location || buildLocation(job) || ""
        ].join("-")

    ).trim().toLowerCase();

}


/* =========================================================
   15. CHECK WHETHER JOB IS ALREADY SAVED
========================================================= */

function isJobSaved(job) {

    const jobId = getJobIdentifier(job);

    if (!jobId) return false;

    const savedJobs = getSavedJobs();

    return savedJobs.some(function (savedJob) {

        return getJobIdentifier(savedJob) === jobId;

    });

}


/* =========================================================
   16. SAVE JOB
========================================================= */

function saveJob(job) {

    const savedJobs = getSavedJobs();

    const jobId = getJobIdentifier(job);

    if (!jobId) {

        showJobMessage(
            "This job could not be saved because its details are incomplete."
        );

        return null;

    }

    const alreadySaved = savedJobs.some(function (savedJob) {

        return getJobIdentifier(savedJob) === jobId;

    });

    if (alreadySaved) {
        return false;
    }

    const jobToSave = {

        ...job,

        savedAt: new Date().toISOString()

    };

    savedJobs.push(jobToSave);

    try {

        localStorage.setItem(
            SAVED_JOBS_KEY,
            JSON.stringify(savedJobs)
        );

        // Update Saved Jobs section immediately.
        displaySavedJobs();

        return true;

    } catch (error) {

        console.error(
            "Could not save job:",
            error
        );

        showJobMessage(
            "Your browser could not save this job. Please try again."
        );

        return null;

    }

}


/* =========================================================
   17. DISPLAY SAVED JOBS
========================================================= */

function displaySavedJobs() {

    if (!savedJobsContainer) return;

    const savedJobs = getSavedJobs();

    // Update saved jobs count.
    if (savedJobsCount) {

        savedJobsCount.textContent =
            `${savedJobs.length} Saved Job${savedJobs.length === 1 ? "" : "s"}`;

    }

    savedJobsContainer.innerHTML = "";

    // Display empty message.
    if (savedJobs.length === 0) {

        savedJobsContainer.innerHTML = `

            <div class="saved-jobs-empty">

                <div class="empty-icon">🔖</div>

                <h3>No Saved Jobs Yet</h3>

                <p>
                    Jobs you save will appear here.
                    Explore available vacancies and save
                    the opportunities you are interested in.
                </p>

            </div>

        `;

        return;

    }

    // Display every saved job.
    savedJobs.forEach(function (job, index) {

        const card = createSavedJobCard(job, index);

        savedJobsContainer.appendChild(card);

    });

}


/* =========================================================
   18. CREATE SAVED JOB CARD
========================================================= */

function createSavedJobCard(job, index) {

    const card = document.createElement("article");

    card.className = "saved-job-card";

    const title = escapeHTML(
        job.title || "Job Position"
    );

    const company = escapeHTML(
        job.company_name || "Company"
    );

    const location = escapeHTML(
        job.location ||
        buildLocation(job) ||
        "Location not specified"
    );

    const employmentType = escapeHTML(
        job.employment_type || "Not specified"
    );

    const rawApplyUrl =
        job.apply_url ||
        job.job_apply_link ||
        "";

    const safeApplyUrl = isSafeHttpUrl(rawApplyUrl)
        ? rawApplyUrl
        : "";

    const savedDate = job.savedAt
        ? new Date(job.savedAt).toLocaleDateString()
        : "Date not available";


    card.innerHTML = `

        <div class="saved-job-content">

            <span class="job-source-badge">
                Saved Job
            </span>

            <h3>${title}</h3>

            <p class="job-company">
                ${company}
            </p>

            <div class="job-details">

                <span>📍 ${location}</span>

                <span>💼 ${employmentType}</span>

            </div>

            <p class="saved-job-date">
                Saved on: ${escapeHTML(savedDate)}
            </p>

        </div>


        <div class="saved-job-actions">

            ${
                safeApplyUrl
                    ? `
                        <a
                            href="${escapeAttribute(safeApplyUrl)}"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="primary-btn"
                        >
                            View &amp; Apply
                        </a>
                    `
                    : `
                        <span class="job-status job-status-neutral">
                            Application link unavailable
                        </span>
                    `
            }


            <button
                type="button"
                class="secondary-btn remove-saved-job-btn"
            >
                Remove
            </button>

        </div>

    `;


    const removeButton =
        card.querySelector(".remove-saved-job-btn");


    if (removeButton) {

        removeButton.addEventListener("click", function () {

            removeSavedJob(index);

        });

    }

    return card;

}


/* =========================================================
   19. REMOVE SAVED JOB
========================================================= */

function removeSavedJob(index) {

    const savedJobs = getSavedJobs();

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= savedJobs.length
    ) {
        return;
    }

    savedJobs.splice(index, 1);

    try {

        localStorage.setItem(
            SAVED_JOBS_KEY,
            JSON.stringify(savedJobs)
        );

        // Refresh Saved Jobs list and count.
        displaySavedJobs();

        // Update Save Job buttons in current search results.
        if (jobsContainer && currentJobs.length > 0) {

            displayJobs(currentJobs);

        }

    } catch (error) {

        console.error(
            "Could not remove saved job:",
            error
        );

    }

}


/* =========================================================
   20. LOADING STATE
========================================================= */

function setLoadingState(isLoading) {

    if (isLoading && jobsContainer) {

        jobsContainer.innerHTML = `

            <div class="jobs-loading">

                <div class="loading-spinner"></div>

                <h3>Finding Jobs...</h3>

                <p>
                    Searching for current job vacancies.
                </p>

            </div>

        `;

        if (jobResultCount) {
            jobResultCount.textContent = "Searching...";
        }

    }

    if (refreshJobsButton) {

        refreshJobsButton.disabled = isLoading;

        refreshJobsButton.textContent = isLoading
            ? "Refreshing..."
            : "Refresh Jobs";

    }

}


/* =========================================================
   21. ERROR MESSAGE
========================================================= */

function showApiNotConnectedMessage() {

    showJobMessage(
        "The live job service could not be reached. Please try again later."
    );

}


function showJobMessage(message) {

    if (!jobsContainer) return;

    jobsContainer.innerHTML = `

        <div class="jobs-empty-state">

            <div class="empty-icon">🌐</div>

            <h3>Job Service Message</h3>

            <p>${escapeHTML(message)}</p>

            <button
                type="button"
                class="secondary-btn retry-jobs-btn"
            >
                Try Again
            </button>

        </div>

    `;

    const retryButton =
        jobsContainer.querySelector(".retry-jobs-btn");

    if (retryButton) {

        retryButton.addEventListener("click", function () {

            searchJobs();

        });

    }

    if (jobResultCount) {
        jobResultCount.textContent = "Unable to load";
    }

}


/* =========================================================
   22. HTML SECURITY
========================================================= */

function escapeHTML(value) {

    if (value === null || value === undefined) {
        return "";
    }

    return String(value)

        .replace(/&/g, "&amp;")

        .replace(/</g, "&lt;")

        .replace(/>/g, "&gt;")

        .replace(/"/g, "&quot;")

        .replace(/'/g, "&#039;");

}


/* =========================================================
   23. ATTRIBUTE SECURITY
========================================================= */

function escapeAttribute(value) {

    return escapeHTML(value);

}


/* =========================================================
   24. APPLY LINK VALIDATION
========================================================= */

function isSafeHttpUrl(value) {

    try {

        const url = new URL(value);

        return (

            url.protocol === "https:" ||
            url.protocol === "http:"

        );

    } catch (error) {

        return false;

    }

}
