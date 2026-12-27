/* =========================================================
   careerforge - APPLICATION TRACKER
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================================
       ELEMENTS
       ===================================================== */

    const addApplicationBtn =
        document.getElementById("addApplicationBtn");

    const emptyAddBtn =
        document.getElementById("emptyAddBtn");

    const applicationModal =
        document.getElementById("applicationModal");

    const modalOverlay =
        document.getElementById("modalOverlay");

    const closeApplicationModal =
        document.getElementById("closeApplicationModal");

    const cancelApplicationBtn =
        document.getElementById("cancelApplicationBtn");

    const applicationForm =
        document.getElementById("applicationForm");

    const applicationsContainer =
        document.getElementById("applicationsContainer");

    const applicationSearch =
        document.getElementById("applicationSearch");

    const statusFilter =
        document.getElementById("statusFilter");

    const applicationCount =
        document.getElementById("applicationCount");

    const applicationFormMessage =
        document.getElementById("applicationFormMessage");


    /* =====================================================
       STORAGE KEY
       ===================================================== */

    const STORAGE_KEY = "careerforgeApplications";


    /* =====================================================
       GET APPLICATIONS
       ===================================================== */

    function getApplications() {

        try {

            const saved =
                localStorage.getItem(STORAGE_KEY);

            if (!saved) {
                return [];
            }

            const applications =
                JSON.parse(saved);

            return Array.isArray(applications)
                ? applications
                : [];

        } catch (error) {

            console.error(
                "Unable to load applications:",
                error
            );

            return [];
        }
    }


    /* =====================================================
       SAVE APPLICATIONS
       ===================================================== */

    function saveApplications(applications) {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(applications)
        );
    }


    /* =====================================================
       CURRENT USER
       ===================================================== */

    function getCurrentUserKey() {

        const user =
            localStorage.getItem("careerforgeCurrentUser");

        if (user) {
            return user;
        }

        return "guest";
    }


    /* =====================================================
       MODAL
       ===================================================== */

    function openModal() {

        if (!applicationModal) {
            return;
        }

        applicationModal.hidden = false;

        document.body.style.overflow = "hidden";

        const appliedDate =
            document.getElementById("appliedDate");

        if (appliedDate && !appliedDate.value) {

            const today =
                new Date().toISOString().split("T")[0];

            appliedDate.value = today;
        }

        const companyName =
            document.getElementById("companyName");

        if (companyName) {
            setTimeout(() => {
                companyName.focus();
            }, 100);
        }
    }


    function closeModal() {

        if (!applicationModal) {
            return;
        }

        applicationModal.hidden = true;

        document.body.style.overflow = "";

        clearFormMessage();
    }


    if (addApplicationBtn) {

        addApplicationBtn.addEventListener(
            "click",
            openModal
        );
    }


    if (emptyAddBtn) {

        emptyAddBtn.addEventListener(
            "click",
            openModal
        );
    }


    if (closeApplicationModal) {

        closeApplicationModal.addEventListener(
            "click",
            closeModal
        );
    }


    if (cancelApplicationBtn) {

        cancelApplicationBtn.addEventListener(
            "click",
            closeModal
        );
    }


    if (modalOverlay) {

        modalOverlay.addEventListener(
            "click",
            closeModal
        );
    }


    /* =====================================================
       ESCAPE KEY
       ===================================================== */

    document.addEventListener(
        "keydown",
        (event) => {

            if (
                event.key === "Escape" &&
                applicationModal &&
                !applicationModal.hidden
            ) {
                closeModal();
            }
        }
    );


    /* =====================================================
       FORM MESSAGE
       ===================================================== */

    function showFormMessage(message) {

        if (!applicationFormMessage) {
            return;
        }

        applicationFormMessage.textContent =
            message;
    }


    function clearFormMessage() {

        if (!applicationFormMessage) {
            return;
        }

        applicationFormMessage.textContent = "";
    }


    /* =====================================================
       ADD APPLICATION
       ===================================================== */

    if (applicationForm) {

        applicationForm.addEventListener(
            "submit",
            (event) => {

                event.preventDefault();

                clearFormMessage();


                const companyName =
                    document
                        .getElementById("companyName")
                        .value
                        .trim();

                const jobRole =
                    document
                        .getElementById("jobRole")
                        .value
                        .trim();

                const appliedDate =
                    document
                        .getElementById("appliedDate")
                        .value;

                const deadline =
                    document
                        .getElementById("applicationDeadline")
                        .value;

                const status =
                    document
                        .getElementById("applicationStatus")
                        .value;

                const applicationLink =
                    document
                        .getElementById("applicationLink")
                        .value
                        .trim();

                const notes =
                    document
                        .getElementById("applicationNotes")
                        .value
                        .trim();


                /* -----------------------------------------
                   VALIDATION
                   ----------------------------------------- */

                if (!companyName || !jobRole) {

                    showFormMessage(
                        "Please enter the company name and job role."
                    );

                    return;
                }


                if (!appliedDate) {

                    showFormMessage(
                        "Please select the applied date."
                    );

                    return;
                }


                if (
                    applicationLink &&
                    !isValidURL(applicationLink)
                ) {

                    showFormMessage(
                        "Please enter a valid application link."
                    );

                    return;
                }


                /* -----------------------------------------
                   CREATE APPLICATION
                   ----------------------------------------- */

                const applications =
                    getApplications();

                const newApplication = {

                    id:
                        Date.now().toString(),

                    userKey:
                        getCurrentUserKey(),

                    company:
                        companyName,

                    role:
                        jobRole,

                    appliedDate:
                        appliedDate,

                    deadline:
                        deadline || "",

                    status:
                        status,

                    applicationLink:
                        applicationLink,

                    notes:
                        notes,

                    createdAt:
                        new Date().toISOString()
                };


                applications.unshift(
                    newApplication
                );


                saveApplications(
                    applications
                );


                /* -----------------------------------------
                   RESET
                   ----------------------------------------- */

                applicationForm.reset();

                closeModal();

                renderApplications();

                updateStatistics();
            }
        );
    }


    /* =====================================================
       URL VALIDATION
       ===================================================== */

    function isValidURL(value) {

        try {

            const url =
                new URL(value);

            return (
                url.protocol === "http:" ||
                url.protocol === "https:"
            );

        } catch {

            return false;
        }
    }


    /* =====================================================
       GET USER APPLICATIONS
       ===================================================== */

    function getUserApplications() {

        const userKey =
            getCurrentUserKey();

        return getApplications().filter(
            application =>
                application.userKey === userKey
        );
    }


    /* =====================================================
       FORMAT DATE
       ===================================================== */

    function formatDate(dateString) {

        if (!dateString) {
            return "Not provided";
        }

        const date =
            new Date(
                `${dateString}T00:00:00`
            );

        if (Number.isNaN(date.getTime())) {
            return "Not provided";
        }

        return date.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );
    }


    /* =====================================================
       COMPANY INITIAL
       ===================================================== */

    function getCompanyInitial(company) {

        if (!company) {
            return "?";
        }

        return company
            .trim()
            .charAt(0)
            .toUpperCase();
    }


    /* =====================================================
       STATUS CLASS
       ===================================================== */

    function getStatusClass(status) {

        switch (status) {

            case "Applied":
                return "status-applied";

            case "Shortlisted":
                return "status-shortlisted";

            case "Interview":
                return "status-interview";

            case "Selected":
                return "status-selected";

            case "Rejected":
                return "status-rejected";

            default:
                return "status-applied";
        }
    }


    /* =====================================================
       DEADLINE STATUS
       ===================================================== */

    function getDeadlineText(deadline) {

        if (!deadline) {
            return "Deadline: Not provided";
        }

        const today =
            new Date();

        today.setHours(
            0,
            0,
            0,
            0
        );

        const deadlineDate =
            new Date(
                `${deadline}T00:00:00`
            );

        deadlineDate.setHours(
            0,
            0,
            0,
            0
        );


        if (deadlineDate < today) {

            return `
                <span class="deadline-expired">
                    Deadline: ${formatDate(deadline)}
                    — Expired
                </span>
            `;
        }


        if (
            deadlineDate.getTime() ===
            today.getTime()
        ) {

            return `
                <span class="deadline-today">
                    Deadline: ${formatDate(deadline)}
                    — Today
                </span>
            `;
        }


        return `
            Deadline: ${formatDate(deadline)}
        `;
    }


    /* =====================================================
       RENDER APPLICATIONS
       ===================================================== */

    function renderApplications() {

        if (!applicationsContainer) {
            return;
        }


        const applications =
            getUserApplications();


        const searchTerm =
            applicationSearch
                ? applicationSearch.value
                    .trim()
                    .toLowerCase()
                : "";


        const selectedStatus =
            statusFilter
                ? statusFilter.value
                : "all";


        const filteredApplications =
            applications.filter(
                application => {

                    const matchesSearch =
                        !searchTerm ||
                        application.company
                            .toLowerCase()
                            .includes(searchTerm) ||
                        application.role
                            .toLowerCase()
                            .includes(searchTerm);


                    const matchesStatus =
                        selectedStatus === "all" ||
                        application.status ===
                            selectedStatus;


                    return (
                        matchesSearch &&
                        matchesStatus
                    );
                }
            );


        if (applicationCount) {

            applicationCount.textContent =
                `${filteredApplications.length} ${
                    filteredApplications.length === 1
                        ? "application"
                        : "applications"
                }`;
        }


        if (
            filteredApplications.length === 0
        ) {

            renderEmptyState(
                applications.length === 0
            );

            return;
        }


        applicationsContainer.innerHTML =
            filteredApplications
                .map(
                    application =>
                        createApplicationCard(
                            application
                        )
                )
                .join("");


        attachCardEvents();
    }


    /* =====================================================
       EMPTY STATE
       ===================================================== */

    function renderEmptyState(
        noApplicationsAtAll
    ) {

        if (!applicationsContainer) {
            return;
        }


        if (noApplicationsAtAll) {

            applicationsContainer.innerHTML = `

                <div class="empty-applications">

                    <div class="empty-icon">
                        +
                    </div>

                    <h3>
                        No applications yet
                    </h3>

                    <p>
                        Start tracking your job applications
                        by adding your first application.
                    </p>

                    <button
                        type="button"
                        class="primary-btn"
                        id="dynamicEmptyAddBtn"
                    >
                        Add Your First Application
                    </button>

                </div>
            `;


            const dynamicButton =
                document.getElementById(
                    "dynamicEmptyAddBtn"
                );


            if (dynamicButton) {

                dynamicButton.addEventListener(
                    "click",
                    openModal
                );
            }

            return;
        }


        applicationsContainer.innerHTML = `

            <div class="empty-applications">

                <div class="empty-icon">
                    ✓
                </div>

                <h3>
                    No matching applications
                </h3>

                <p>
                    No applications match your current
                    search or status filter.
                </p>

                <button
                    type="button"
                    class="secondary-btn"
                    id="clearApplicationFilters"
                >
                    Clear Filters
                </button>

            </div>
        `;


        const clearButton =
            document.getElementById(
                "clearApplicationFilters"
            );


        if (clearButton) {

            clearButton.addEventListener(
                "click",
                () => {

                    if (applicationSearch) {
                        applicationSearch.value = "";
                    }

                    if (statusFilter) {
                        statusFilter.value = "all";
                    }

                    renderApplications();
                }
            );
        }
    }


    /* =====================================================
       CREATE APPLICATION CARD
       ===================================================== */

    function createApplicationCard(
        application
    ) {

        const statusClass =
            getStatusClass(
                application.status
            );


        const deadlineText =
            getDeadlineText(
                application.deadline
            );


        const safeCompany =
            escapeHTML(
                application.company
            );

        const safeRole =
            escapeHTML(
                application.role
            );

        const safeStatus =
            escapeHTML(
                application.status
            );


        return `

            <article
                class="application-card"
                data-id="${application.id}"
            >

                <!-- Company -->

                <div class="application-company">

                    <div class="company-logo">
                        ${getCompanyInitial(
                            application.company
                        )}
                    </div>

                    <div>

                        <h3>
                            ${safeCompany}
                        </h3>

                        <p>
                            ${safeRole}
                        </p>

                    </div>

                </div>


                <!-- Details -->

                <div class="application-details">

                    <div class="application-detail">

                        <strong>
                            Applied:
                        </strong>

                        <span>
                            ${formatDate(
                                application.appliedDate
                            )}
                        </span>

                    </div>


                    <div class="application-detail">

                        <strong>
                            ${deadlineText}
                        </strong>

                    </div>

                </div>


                <!-- Status + Actions -->

                <div class="application-status-area">

                    <span
                        class="application-status ${statusClass}"
                    >
                        ${safeStatus}
                    </span>


                    <div class="application-actions">

                        ${
                            application.applicationLink
                                ? `
                                    <button
                                        type="button"
                                        class="application-action-btn open-link"
                                        data-id="${application.id}"
                                        title="Open application"
                                    >
                                        Open
                                    </button>
                                `
                                : ""
                        }


                        <button
                            type="button"
                            class="application-action-btn edit-application"
                            data-id="${application.id}"
                            title="Edit application"
                        >
                            Edit
                        </button>


                        <button
                            type="button"
                            class="application-action-btn delete delete-application"
                            data-id="${application.id}"
                            title="Delete application"
                        >
                            Delete
                        </button>

                    </div>

                </div>

            </article>
        `;
    }


    /* =====================================================
       ATTACH CARD EVENTS
       ===================================================== */

    function attachCardEvents() {

        const deleteButtons =
            document.querySelectorAll(
                ".delete-application"
            );


        deleteButtons.forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        deleteApplication(
                            button.dataset.id
                        );
                    }
                );
            }
        );


        const editButtons =
            document.querySelectorAll(
                ".edit-application"
            );


        editButtons.forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        editApplication(
                            button.dataset.id
                        );
                    }
                );
            }
        );


        const openButtons =
            document.querySelectorAll(
                ".open-link"
            );


        openButtons.forEach(
            button => {

                button.addEventListener(
                    "click",
                    () => {

                        openApplicationLink(
                            button.dataset.id
                        );
                    }
                );
            }
        );
    }


    /* =====================================================
       DELETE APPLICATION
       ===================================================== */

    function deleteApplication(id) {

        const applications =
            getApplications();


        const application =
            applications.find(
                item => item.id === id
            );


        if (!application) {
            return;
        }


        const confirmed =
            window.confirm(
                `Delete the application for ${application.company} - ${application.role}?`
            );


        if (!confirmed) {
            return;
        }


        const updatedApplications =
            applications.filter(
                item => item.id !== id
            );


        saveApplications(
            updatedApplications
        );


        renderApplications();

        updateStatistics();
    }


    /* =====================================================
       EDIT APPLICATION
       ===================================================== */

    function editApplication(id) {

        const applications =
            getApplications();


        const application =
            applications.find(
                item => item.id === id
            );


        if (!application) {
            return;
        }


        document.getElementById(
            "companyName"
        ).value =
            application.company || "";


        document.getElementById(
            "jobRole"
        ).value =
            application.role || "";


        document.getElementById(
            "appliedDate"
        ).value =
            application.appliedDate || "";


        document.getElementById(
            "applicationDeadline"
        ).value =
            application.deadline || "";


        document.getElementById(
            "applicationStatus"
        ).value =
            application.status || "Applied";


        document.getElementById(
            "applicationLink"
        ).value =
            application.applicationLink || "";


        document.getElementById(
            "applicationNotes"
        ).value =
            application.notes || "";


        /*
         * Store the ID temporarily so the submit
         * handler knows this is an edit.
         */

        applicationForm.dataset.editingId =
            application.id;


        openModal();
    }


    /* =====================================================
       HANDLE EDIT SUBMISSION
       ===================================================== */

    if (applicationForm) {

        applicationForm.addEventListener(
            "submit",
            handleFormSubmit
        );
    }


    function handleFormSubmit(event) {

        /*
         * This second handler replaces the normal
         * submit behavior with add/edit handling.
         */

        event.preventDefault();


        const company =
            document.getElementById(
                "companyName"
            ).value.trim();


        const role =
            document.getElementById(
                "jobRole"
            ).value.trim();


        const appliedDate =
            document.getElementById(
                "appliedDate"
            ).value;


        const deadline =
            document.getElementById(
                "applicationDeadline"
            ).value;


        const status =
            document.getElementById(
                "applicationStatus"
            ).value;


        const applicationLink =
            document.getElementById(
                "applicationLink"
            ).value.trim();


        const notes =
            document.getElementById(
                "applicationNotes"
            ).value.trim();


        /*
         * If this is not an edit, the first submit
         * handler above already handles it.
         */

        const editingId =
            applicationForm.dataset.editingId;


        if (!editingId) {
            return;
        }


        if (!company || !role || !appliedDate) {

            showFormMessage(
                "Please fill in all required fields."
            );

            return;
        }


        if (
            applicationLink &&
            !isValidURL(applicationLink)
        ) {

            showFormMessage(
                "Please enter a valid application link."
            );

            return;
        }


        const applications =
            getApplications();


        const index =
            applications.findIndex(
                item =>
                    item.id === editingId
            );


        if (index === -1) {
            return;
        }


        applications[index] = {

            ...applications[index],

            company:
                company,

            role:
                role,

            appliedDate:
                appliedDate,

            deadline:
                deadline || "",

            status:
                status,

            applicationLink:
                applicationLink,

            notes:
                notes,

            updatedAt:
                new Date().toISOString()
        };


        saveApplications(
            applications
        );


        delete applicationForm.dataset.editingId;


        applicationForm.reset();

        closeModal();

        renderApplications();

        updateStatistics();
    }


    /* =====================================================
       SEARCH
       ===================================================== */

    if (applicationSearch) {

        applicationSearch.addEventListener(
            "input",
            renderApplications
        );
    }


    /* =====================================================
       STATUS FILTER
       ===================================================== */

    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            renderApplications
        );
    }


    /* =====================================================
       OPEN APPLICATION LINK
       ===================================================== */

    function openApplicationLink(id) {

        const application =
            getApplications().find(
                item => item.id === id
            );


        if (
            !application ||
            !application.applicationLink
        ) {
            return;
        }


        window.open(
            application.applicationLink,
            "_blank",
            "noopener,noreferrer"
        );
    }


    /* =====================================================
       UPDATE STATISTICS
       ===================================================== */

    function updateStatistics() {

        const applications =
            getUserApplications();


        const total =
            applications.length;


        const active =
            applications.filter(
                application =>
                    application.status ===
                        "Applied" ||
                    application.status ===
                        "Shortlisted" ||
                    application.status ===
                        "Interview"
            ).length;


        const interviews =
            applications.filter(
                application =>
                    application.status ===
                    "Interview"
            ).length;


        const selected =
            applications.filter(
                application =>
                    application.status ===
                    "Selected"
            ).length;


        const totalElement =
            document.getElementById(
                "totalApplications"
            );


        const activeElement =
            document.getElementById(
                "activeApplications"
            );


        const interviewElement =
            document.getElementById(
                "interviewApplications"
            );


        const selectedElement =
            document.getElementById(
                "selectedApplications"
            );


        if (totalElement) {
            totalElement.textContent =
                total;
        }


        if (activeElement) {
            activeElement.textContent =
                active;
        }


        if (interviewElement) {
            interviewElement.textContent =
                interviews;
        }


        if (selectedElement) {
            selectedElement.textContent =
                selected;
        }
    }


    /* =====================================================
       HTML ESCAPE
       ===================================================== */

    function escapeHTML(value) {

        return String(value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }


    /* =====================================================
       USER DISPLAY
       ===================================================== */

    function loadUserName() {

        const navUserName =
            document.getElementById(
                "navUserName"
            );


        if (!navUserName) {
            return;
        }


        const savedName =
            localStorage.getItem(
                "careerforgeUserName"
            );


        if (savedName) {

            navUserName.textContent =
                savedName;
        }
    }


    /* =====================================================
       LOGOUT
       ===================================================== */

    const logoutBtn =
        document.getElementById(
            "logoutBtn"
        );


    if (logoutBtn) {

        logoutBtn.addEventListener(
            "click",
            () => {

                /*
                 * Firebase authentication will be
                 * connected properly in auth.js.
                 */

                localStorage.removeItem(
                    "careerforgeCurrentUser"
                );

                localStorage.removeItem(
                    "careerforgeUserName"
                );

                window.location.href =
                    "../login.html";
            }
        );
    }


    /* =====================================================
       INITIALIZE
       ===================================================== */

    loadUserName();

    renderApplications();

    updateStatistics();

});