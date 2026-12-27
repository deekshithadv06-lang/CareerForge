// ==========================================
// careerforge - Global Application JavaScript
// File: js/app.js
// ==========================================

document.addEventListener("DOMContentLoaded", function () {

    // --------------------------------------
    // Mobile Navigation
    // --------------------------------------

    const menuButton = document.getElementById("menuButton");
    const mobileMenu = document.getElementById("mobileMenu");

    if (menuButton && mobileMenu) {
        menuButton.addEventListener("click", function () {
            mobileMenu.classList.toggle("active");
            menuButton.classList.toggle("active");
        });
    }

    // --------------------------------------
    // Close mobile menu after clicking link
    // --------------------------------------

    const mobileLinks = document.querySelectorAll(
        "#mobileMenu a"
    );

    mobileLinks.forEach(function (link) {
        link.addEventListener("click", function () {
            if (mobileMenu) {
                mobileMenu.classList.remove("active");
            }

            if (menuButton) {
                menuButton.classList.remove("active");
            }
        });
    });

    // --------------------------------------
    // Smooth scrolling
    // --------------------------------------

    const anchorLinks = document.querySelectorAll(
        'a[href^="#"]'
    );

    anchorLinks.forEach(function (link) {
        link.addEventListener("click", function (event) {

            const targetId = link.getAttribute("href");

            if (!targetId || targetId === "#") {
                return;
            }

            const target = document.querySelector(targetId);

            if (target) {
                event.preventDefault();

                target.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }
        });
    });

    // --------------------------------------
    // Current year
    // --------------------------------------

    const yearElements = document.querySelectorAll(
        "[data-current-year]"
    );

    yearElements.forEach(function (element) {
        element.textContent = new Date().getFullYear();
    });

    // --------------------------------------
    // Back-to-top button
    // --------------------------------------

    const backToTop = document.getElementById("backToTop");

    if (backToTop) {

        window.addEventListener("scroll", function () {

            if (window.scrollY > 400) {
                backToTop.classList.add("visible");
            } else {
                backToTop.classList.remove("visible");
            }

        });

        backToTop.addEventListener("click", function () {
            window.scrollTo({
                top: 0,
                behavior: "smooth"
            });
        });
    }

    // --------------------------------------
    // Prevent accidental double submission
    // --------------------------------------

    const forms = document.querySelectorAll("form");

    forms.forEach(function (form) {

        form.addEventListener("submit", function () {

            const submitButtons =
                form.querySelectorAll(
                    'button[type="submit"]'
                );

            submitButtons.forEach(function (button) {

                // Do not disable forms that explicitly manage
                // their own loading state.
                if (
                    !form.id ||
                    ![
                        "loginForm",
                        "registerForm",
                        "mockInterviewForm"
                    ].includes(form.id)
                ) {
                    button.dataset.originalText =
                        button.textContent;

                    button.disabled = true;

                    setTimeout(function () {
                        button.disabled = false;
                    }, 5000);
                }

            });

        });

    });

    // --------------------------------------
    // External links
    // --------------------------------------

    const externalLinks = document.querySelectorAll(
        'a[data-external="true"]'
    );

    externalLinks.forEach(function (link) {
        link.setAttribute("target", "_blank");
        link.setAttribute("rel", "noopener noreferrer");
    });

    // --------------------------------------
    // Add page-loaded class
    // --------------------------------------

    document.body.classList.add("page-loaded");

});