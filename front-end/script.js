(() => {
    "use strict";

    const header = document.querySelector(".site-header");
    const navToggle = document.querySelector(".nav-toggle");
    const primaryNav = document.getElementById("primary-nav");
    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* ------------------------------------------------------------------
       Header state
       ------------------------------------------------------------------ */
    const updateHeaderState = () => {
        if (!header) return;
        header.classList.toggle("is-scrolled", window.scrollY > 8);
    };

    updateHeaderState();
    window.addEventListener("scroll", updateHeaderState, { passive: true });

    /* ------------------------------------------------------------------
       Mobile navigation
       ------------------------------------------------------------------ */
    const setMenu = (open) => {
        if (!header || !navToggle) return;
        header.classList.toggle("nav-open", open);
        navToggle.setAttribute("aria-expanded", String(open));
        navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    };

    const isMenuOpen = () => Boolean(header && header.classList.contains("nav-open"));

    if (header && navToggle && primaryNav) {
        navToggle.addEventListener("click", () => {
            const willOpen = navToggle.getAttribute("aria-expanded") !== "true";
            setMenu(willOpen);
        });

        primaryNav.addEventListener("click", (event) => {
            if (event.target.closest("a")) {
                setMenu(false);
            }
        });

        document.addEventListener("click", (event) => {
            if (isMenuOpen() && !header.contains(event.target)) {
                setMenu(false);
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && isMenuOpen()) {
                setMenu(false);
                navToggle.focus();
            }
        });

        const desktopQuery = window.matchMedia("(min-width: 821px)");
        const closeOnDesktop = (event) => {
            if (event.matches) setMenu(false);
        };

        if (typeof desktopQuery.addEventListener === "function") {
            desktopQuery.addEventListener("change", closeOnDesktop);
        } else if (typeof desktopQuery.addListener === "function") {
            desktopQuery.addListener(closeOnDesktop);
        }
    }

    /* ------------------------------------------------------------------
       Active navigation link
       ------------------------------------------------------------------ */
    const sectionIds = ["home", "work", "about", "toolkit", "contact"];
    const watchedSections = sectionIds
        .map((id) => document.getElementById(id))
        .filter(Boolean);

    const setActiveLink = (activeId) => {
        navLinks.forEach((link) => {
            const isActive = link.hash === `#${activeId}`;
            link.classList.toggle("is-active", isActive);

            if (isActive) {
                link.setAttribute("aria-current", "location");
            } else {
                link.removeAttribute("aria-current");
            }
        });
    };

    if ("IntersectionObserver" in window && watchedSections.length) {
        const sectionObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setActiveLink(entry.target.id);
                    }
                });
            },
            {
                rootMargin: "-38% 0px -55% 0px",
                threshold: 0
            }
        );

        watchedSections.forEach((section) => sectionObserver.observe(section));
    }

    /* ------------------------------------------------------------------
       Reveal on scroll
       ------------------------------------------------------------------ */
    const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));

    if (revealItems.length && "IntersectionObserver" in window && !prefersReducedMotion.matches) {
        const revealObserver = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                rootMargin: "0px 0px -8% 0px",
                threshold: 0.01
            }
        );

        revealItems.forEach((item) => {
            item.classList.add("will-reveal");
            revealObserver.observe(item);
        });
    }

    /* ------------------------------------------------------------------
       Copy email button
       ------------------------------------------------------------------ */
    const copyButton = document.querySelector("[data-copy]");
    const copyStatus = document.querySelector(".copy-status");

    const copyWithFallback = async (text) => {
        if (navigator.clipboard && window.isSecureContext) {
            try {
                await navigator.clipboard.writeText(text);
                return;
            } catch (error) {
                // Fall through to the legacy method below.
            }
        }

        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "fixed";
        textArea.style.top = "0";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.select();
        textArea.setSelectionRange(0, text.length);

        let copied = false;
        try {
            copied = document.execCommand("copy");
        } catch (error) {
            copied = false;
        }

        textArea.remove();

        if (!copied) {
            throw new Error("Copy command was not supported.");
        }
    };

    if (copyButton) {
        const copyLabel = copyButton.querySelector(".copy-label");
        let resetTimer;

        copyButton.hidden = false;

        copyButton.addEventListener("click", async () => {
            try {
                await copyWithFallback(copyButton.dataset.copy || "");

                copyButton.classList.add("is-copied");
                if (copyLabel) copyLabel.textContent = "Copied";
                if (copyStatus) copyStatus.textContent = "Email address copied to clipboard.";

                window.clearTimeout(resetTimer);
                resetTimer = window.setTimeout(() => {
                    copyButton.classList.remove("is-copied");
                    if (copyLabel) copyLabel.textContent = "Copy email";
                    if (copyStatus) copyStatus.textContent = "";
                }, 2600);
            } catch (error) {
                copyButton.classList.remove("is-copied");
                if (copyLabel) copyLabel.textContent = "Copy email";
                if (copyStatus) {
                    copyStatus.textContent = "Couldn’t copy automatically — please use the Email me button instead.";
                }
            }
        });
    }
})();
