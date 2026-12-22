/* ==========================================================================
   VerdictKeys — Shared Interactive Scripts (Vanilla JS)
   Handles: Sticky header shadow, mobile menu fallback, Affiliate popover
   accessibility, Review/Blog filtering & live search, Contact form notice.
   ========================================================================== */

(function () {
  "use strict";

  /* 1. Sticky Header Scroll Shadow */
  const header = document.querySelector(".site-header");
  if (header) {
    const syncHeaderScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    syncHeaderScroll();
    window.addEventListener("scroll", syncHeaderScroll, { passive: true });
  }

  /* 2. Mobile Menu Popover Fallback (for older browsers without Popover API) */
  const menuBtn = document.querySelector(".menu-button");
  const siteMenu = document.getElementById("site-menu");
  if (menuBtn && siteMenu) {
    const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");
    if (!supportsPopover) {
      menuBtn.addEventListener("click", (e) => {
        e.preventDefault();
        const isOpen = siteMenu.classList.toggle("is-fallback-open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
      document.addEventListener("click", (e) => {
        if (!siteMenu.contains(e.target) && !menuBtn.contains(e.target)) {
          siteMenu.classList.remove("is-fallback-open");
          menuBtn.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          siteMenu.classList.remove("is-fallback-open");
          menuBtn.setAttribute("aria-expanded", "false");
        }
      });
    } else {
      siteMenu.addEventListener("toggle", (e) => {
        menuBtn.setAttribute("aria-expanded", String(e.newState === "open"));
      });
    }
  }

  /* 3. Navbar Affiliate Popover Hover/Escape Accessibility */
  const affiliateItem = document.querySelector(".nav-affiliate-item");
  if (affiliateItem) {
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        affiliateItem.classList.remove("is-open");
        const active = document.activeElement;
        if (active && affiliateItem.contains(active)) {
          active.blur();
        }
      }
    });
  }

  /* 4. Live Search & Category Filtering on Reviews & Blogs Pages */
  const filterRoot = document.querySelector("[data-filter-root]");
  if (filterRoot) {
    const items = Array.from(filterRoot.querySelectorAll("[data-filter-item]"));
    const searchInput = filterRoot.querySelector("[data-filter-search]");
    const pillButtons = Array.from(filterRoot.querySelectorAll("[data-filter-category]"));
    const emptyState = filterRoot.querySelector("[data-filter-empty]");
    const countLabel = filterRoot.querySelector("[data-filter-count]");

    let activeCategory = "all";

    const params = new URLSearchParams(window.location.search);
    const paramCat = params.get("category");
    const paramQ = params.get("q");
    if (paramCat) {
      const matchBtn = pillButtons.find(
        (btn) => btn.dataset.filterCategory.toLowerCase() === paramCat.toLowerCase()
      );
      if (matchBtn) {
        activeCategory = matchBtn.dataset.filterCategory;
      }
    }
    if (paramQ && searchInput) {
      searchInput.value = paramQ;
    }

    const applyFilter = () => {
      const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
      let visibleCount = 0;

      pillButtons.forEach((btn) => {
        const isSelected = btn.dataset.filterCategory === activeCategory;
        btn.classList.toggle("is-active", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      });

      items.forEach((el) => {
        const itemCats = (el.dataset.category || "").toLowerCase().split(",").map((s) => s.trim());
        const itemLicense = (el.dataset.license || "").toLowerCase();
        const text = (el.textContent + " " + (el.dataset.keywords || "")).toLowerCase();

        const matchesCategory =
          activeCategory === "all" ||
          itemCats.includes(activeCategory.toLowerCase()) ||
          itemLicense === activeCategory.toLowerCase();
        const matchesQuery = !query || text.includes(query);

        const show = matchesCategory && matchesQuery;
        el.hidden = !show;
        if (show) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.classList.toggle("is-visible", visibleCount === 0);
      }
      if (countLabel) {
        countLabel.textContent =
          visibleCount === 1 ? "Showing 1 entry" : `Showing ${visibleCount} entries`;
      }
    };

    pillButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activeCategory = btn.dataset.filterCategory;
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilter);
    }

    applyFilter();
  }

  /* 5. Homepage Quick Search Redirect to Reviews Page */
  const homeSearchForm = document.getElementById("home-search-form");
  if (homeSearchForm) {
    homeSearchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const input = homeSearchForm.querySelector("input");
      const val = input ? input.value.trim() : "";
      const target = val ? `reviews.html?q=${encodeURIComponent(val)}` : "reviews.html";
      window.location.href = target;
    });
  }

  /* 6. Contact Form Client-Side Validation & Subject Prefill */
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const subjectField = contactForm.querySelector("#contact-subject");
    const statusBox = document.getElementById("contact-form-status");
    const urlSubject = new URLSearchParams(window.location.search).get("subject");
    if (subjectField && urlSubject) {
      const optionExists = Array.from(subjectField.options).some(
        (opt) => opt.value.toLowerCase() === urlSubject.toLowerCase()
      );
      if (optionExists) {
        subjectField.value = Array.from(subjectField.options).find(
          (opt) => opt.value.toLowerCase() === urlSubject.toLowerCase()
        ).value;
      }
    }

    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      const name = contactForm.querySelector("#contact-name").value.trim();
      const email = contactForm.querySelector("#contact-email").value.trim();
      const phone = contactForm.querySelector("#contact-phone").value.trim();
      const subject = subjectField ? subjectField.value : "General Inquiry";
      const message = contactForm.querySelector("#contact-message").value.trim();

      const mailBody = [
        `Name: ${name}`,
        `Email: ${email}`,
        phone ? `Phone: ${phone}` : null,
        "",
        message,
      ]
        .filter(Boolean)
        .join("\n");

      const mailtoLink = `mailto:contact@verdictkeys.in?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(mailBody)}`;

      if (statusBox) {
        statusBox.className = "form-status is-visible success";
        statusBox.textContent =
          "Your message draft is ready. If your email app does not open automatically, please write directly to contact@verdictkeys.in or call +91 98204 61735.";
      }

      window.location.href = mailtoLink;
    });
  }
})();
