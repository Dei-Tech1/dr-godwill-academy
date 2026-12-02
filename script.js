
/* =========================================
   DR. GODWILL — FUTURE SURGEON ACADEMY
   Main Website JavaScript
   Developed by GODZYA GROUP
   ========================================= */

"use strict";

document.addEventListener("DOMContentLoaded", () => {

    initializeNavigation();
    initializeActivePage();
    initializeAnimations();
    initializeBackToTop();
    initializeFooter();

});

/* =========================================
   MOBILE NAVIGATION
   ========================================= */

function initializeNavigation() {

    const menuToggle = document.getElementById("menuToggle");
    const navigation = document.getElementById("navigation");

    if (!menuToggle || !navigation) return;

    function closeMenu() {

        menuToggle.classList.remove("active");
        navigation.classList.remove("active");

        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");

    }

    function openMenu() {

        menuToggle.classList.add("active");
        navigation.classList.add("active");

        menuToggle.setAttribute("aria-expanded", "true");
        menuToggle.setAttribute("aria-label", "Close navigation");

    }

    menuToggle.addEventListener("click", () => {

        const isOpen = navigation.classList.contains("active");

        if (isOpen) {
            closeMenu();
        } else {
            openMenu();
        }

    });

    navigation.querySelectorAll("a").forEach(link => {

        link.addEventListener("click", closeMenu);

    });

    document.addEventListener("click", event => {

        if (
            !navigation.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            closeMenu();
        }

    });

    document.addEventListener("keydown", event => {

        if (
            event.key === "Escape" &&
            navigation.classList.contains("active")
        ) {
            closeMenu();
            menuToggle.focus();
        }

    });

    window.addEventListener("resize", () => {

        if (window.innerWidth > 1250) {
            closeMenu();
        }

    });

}

/* =========================================
   ACTIVE PAGE NAVIGATION
   ========================================= */

function initializeActivePage() {

    const currentPage =
        window.location.pathname.split("/").pop() || "index.html";

    const navigationLinks =
        document.querySelectorAll(".navigation a");

    navigationLinks.forEach(link => {

        const linkPage = link.getAttribute("href");

        const isActive = linkPage === currentPage;

        link.classList.toggle("active", isActive);

        if (isActive) {

            link.setAttribute("aria-current", "page");

        } else {

            link.removeAttribute("aria-current");

        }

    });

}

/* =========================================
   SCROLL ANIMATIONS
   ========================================= */

function initializeAnimations() {

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) return;

    if (!("IntersectionObserver" in window)) return;

    const animatedElements = document.querySelectorAll(
        ".feature-card, " +
        ".journey-step, " +
        ".level-card, " +
        ".section-heading, " +
        ".motivation-section"
    );

    const observer = new IntersectionObserver(entries => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                if (typeof entry.target.animate === "function") {

                    entry.target.animate(
                        [
                            {
                                opacity: 0.25,
                                transform: "translateY(22px)"
                            },
                            {
                                opacity: 1,
                                transform: "translateY(0)"
                            }
                        ],
                        {
                            duration: 650,
                            easing: "ease-out"
                        }
                    );

                }

                observer.unobserve(entry.target);

            }

        });

    }, {
        threshold: 0.1
    });

    animatedElements.forEach(element => {

        observer.observe(element);

    });

}

/* =========================================
   BACK TO TOP BUTTON
   ========================================= */

function initializeBackToTop() {

    if (document.getElementById("backToTop")) return;

    const button = document.createElement("button");

    button.id = "backToTop";
    button.type = "button";
    button.textContent = "↑";

    button.setAttribute("aria-label", "Back to top");
    button.setAttribute("title", "Back to top");

    Object.assign(button.style, {

        position: "fixed",
        right: "20px",
        bottom: "20px",
        width: "46px",
        height: "46px",
        borderRadius: "12px",
        border: "1px solid #00d9ff",
        background: "#06172e",
        color: "#00d9ff",
        fontSize: "23px",
        fontWeight: "700",
        cursor: "pointer",
        zIndex: "900",
        boxShadow: "0 5px 20px rgba(0, 217, 255, 0.15)",
        opacity: "0",
        visibility: "hidden",
        transition: "opacity 0.3s ease"

    });

    document.body.appendChild(button);

    function updateButton() {

        const visible = window.scrollY > 500;

        button.style.opacity = visible ? "1" : "0";
        button.style.visibility = visible ? "visible" : "hidden";

    }

    window.addEventListener("scroll", updateButton, {
        passive: true
    });

    button.addEventListener("click", () => {

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        window.scrollTo({
            top: 0,
            behavior: reducedMotion ? "auto" : "smooth"
        });

    });

    updateButton();

}

/* =========================================
   AUTOMATIC FOOTER YEAR
   ========================================= */

function initializeFooter() {

    const footer = document.querySelector(".footer-bottom p");

    if (!footer) return;

    const currentYear = new Date().getFullYear();

    footer.childNodes.forEach(node => {

        if (node.nodeType === Node.TEXT_NODE) {

            node.textContent = node.textContent.replace(
                /©\s*\d{4}/,
                `© ${currentYear}`
            );

        }

    });

}

/* =========================================
   END — GODZYA GROUP
   Learn. Care. Heal.
   ========================================= */
