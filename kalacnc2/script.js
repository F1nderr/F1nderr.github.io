/* ============================================================
   KalaCNC – JavaScript
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Navbar scroll state ---------- */
  const navbar = document.getElementById("navbar");
  const onScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("navMenu");

  const closeMenu = () => {
    hamburger.classList.remove("open");
    navMenu.classList.remove("open");
    hamburger.setAttribute("aria-expanded", "false");
    hamburger.setAttribute("aria-label", "Otwórz menu");
  };

  const toggleMenu = () => {
    const isOpen = navMenu.classList.toggle("open");
    hamburger.classList.toggle("open", isOpen);
    hamburger.setAttribute("aria-expanded", String(isOpen));
    hamburger.setAttribute("aria-label", isOpen ? "Zamknij menu" : "Otwórz menu");
  };

  hamburger.addEventListener("click", toggleMenu);

  navMenu.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  // Close menu on outside click
  document.addEventListener("click", (e) => {
    if (!navMenu.contains(e.target) && !hamburger.contains(e.target)) {
      closeMenu();
    }
  });

  // Close menu on Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  /* ---------- Active nav highlighting ---------- */
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  const setActive = (id) => {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("data-nav") === id);
    });
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActive(entry.target.id);
        }
      });
    },
    { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));

  /* ---------- Scroll reveal ---------- */
  const revealEls = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("visible"));
  }

  /* ---------- Lightbox ---------- */
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightboxImg");
  const lightboxCaption = document.getElementById("lightboxCaption");
  const lightboxClose = document.getElementById("lightboxClose");

  const openLightbox = (src, caption) => {
    lightboxImg.src = src;
    lightboxImg.alt = caption || "";
    lightboxCaption.textContent = caption || "";
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lightboxClose.focus();
  };

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lightboxImg.src = "";
  };

  document.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      const src = item.getAttribute("data-lightbox");
      const caption = item.getAttribute("data-caption");
      if (src) openLightbox(src, caption);
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && lightbox.classList.contains("open")) {
      closeLightbox();
    }
  });

  /* ---------- Contact form ---------- */
  const form = document.getElementById("contactForm");
  const formSuccess = document.getElementById("formSuccess");
  const formNote = document.getElementById("formNote");

  const fields = {
    name: {
      input: document.getElementById("name"),
      error: document.getElementById("nameError"),
      validate: (v) => v.trim().length >= 2,
      message: "Podaj imię i nazwisko (min. 2 znaki).",
    },
    email: {
      input: document.getElementById("email"),
      error: document.getElementById("emailError"),
      validate: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
      message: "Podaj poprawny adres e-mail.",
    },
    subject: {
      input: document.getElementById("subject"),
      error: document.getElementById("subjectError"),
      validate: (v) => v.trim().length >= 3,
      message: "Podaj temat (min. 3 znaki).",
    },
    message: {
      input: document.getElementById("message"),
      error: document.getElementById("messageError"),
      validate: (v) => v.trim().length >= 10,
      message: "Wiadomość powinna mieć min. 10 znaków.",
    },
  };

  const validateField = (key) => {
    const field = fields[key];
    const value = field.input.value;
    const valid = field.validate(value);
    field.input.classList.toggle("error", !valid);
    field.error.textContent = valid ? "" : field.message;
    return valid;
  };

  Object.keys(fields).forEach((key) => {
    fields[key].input.addEventListener("input", () => {
      if (fields[key].input.classList.contains("error")) {
        validateField(key);
      }
    });
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let allValid = true;
    Object.keys(fields).forEach((key) => {
      if (!validateField(key)) allValid = false;
    });

    if (!allValid) {
      formSuccess.classList.remove("show");
      return;
    }

    // No backend configured – show confirmation and prepare for future integration.
    const data = {
      name: fields.name.input.value.trim(),
      email: fields.email.input.value.trim(),
      subject: fields.subject.input.value.trim(),
      message: fields.message.input.value.trim(),
      submittedAt: new Date().toISOString(),
    };

    // Placeholder for future backend integration:
    // fetch("/api/contact", { method: "POST", body: JSON.stringify(data), headers: { "Content-Type": "application/json" } })

    console.log("Formularz kontaktowy gotowy do wysłania:", data);

    formSuccess.textContent =
      "Dziękujemy! Twoje zapytanie zostało przyjęte. Skontaktujemy się z Tobą wkrótce.";
    formSuccess.classList.add("show");
    if (formNote) formNote.style.display = "none";
    form.reset();

    // Hide success message after 8 seconds
    setTimeout(() => {
      formSuccess.classList.remove("show");
      if (formNote) formNote.style.display = "";
    }, 8000);
  });

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
