/* ============================================================
   KalaCNC — script.js
   Nawigacja, animacje scroll, lightbox, formularz
   ============================================================ */
(function () {
  "use strict";

  var navbar = document.getElementById("navbar");
  var hamburger = document.getElementById("hamburger");
  var navMenu = document.getElementById("nav-menu");
  var navLinks = document.querySelectorAll(".nav-link");
  var sections = document.querySelectorAll("section[id]");
  var galleryItems = document.querySelectorAll(".gallery-item");
  var lightbox = document.getElementById("lightbox");
  var lightboxImg = document.getElementById("lightbox-img");
  var lightboxTitle = document.getElementById("lightbox-title");
  var lightboxClose = document.getElementById("lightbox-close");
  var lightboxPrev = document.getElementById("lightbox-prev");
  var lightboxNext = document.getElementById("lightbox-next");
  var contactForm = document.getElementById("contact-form");
  var formNote = document.getElementById("form-note");
  var currentGalleryIndex = 0;

  /* ---------- Pasek nawigacji: stan po przewinięciu ---------- */
  function onScroll() {
    navbar.classList.toggle("scrolled", window.scrollY > 24);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobilne ---------- */
  function setMenu(open) {
    navMenu.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", open ? "true" : "false");
    hamburger.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
  }

  hamburger.addEventListener("click", function () {
    setMenu(!navMenu.classList.contains("open"));
  });

  navMenu.addEventListener("click", function (e) {
    if (e.target.closest(".nav-link")) setMenu(false);
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });

  /* ---------- Aktywna zakładka w menu ---------- */
  var activeObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle("active", link.dataset.section === entry.target.id);
        });
      });
    },
    { rootMargin: "-45% 0px -50% 0px" }
  );

  sections.forEach(function (section) {
    activeObserver.observe(section);
  });

  /* ---------- Animacje pojawiania się ---------- */
  var revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll(".reveal").forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ---------- Lightbox ---------- */
  function openLightbox(index) {
    currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
    var item = galleryItems[currentGalleryIndex];
    lightboxImg.src = item.querySelector("img").src;
    lightboxImg.alt = item.querySelector("img").alt;
    lightboxTitle.textContent = item.querySelector("figcaption").textContent +
      " — " + (currentGalleryIndex + 1) + " / " + galleryItems.length;
    lightbox.classList.add("visible");
    lightbox.hidden = false;
  }

  function closeLightbox() {
    lightbox.classList.remove("visible");
    setTimeout(function () { lightbox.hidden = true; }, 300);
  }

  function shiftLightbox(dir) {
    openLightbox(currentGalleryIndex + dir);
  }

  galleryItems.forEach(function (item, i) {
    item.addEventListener("click", function () { openLightbox(i); });
    item.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(i);
      }
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);
  lightboxPrev.addEventListener("click", function () { shiftLightbox(-1); });
  lightboxNext.addEventListener("click", function () { shiftLightbox(1); });
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("visible")) return;
    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowLeft") shiftLightbox(-1);
    else if (e.key === "ArrowRight") shiftLightbox(1);
  });

  /* ---------- Formularz: walidacja po stronie klienta ---------- */
  var validators = {
    "cf-name": function (v) {
      return v.trim().length >= 2 ? "" : "Podaj imię i nazwisko.";
    },
    "cf-email": function (v) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        ? ""
        : "Podaj poprawny adres e-mail.";
    },
    "cf-subject": function (v) {
      return v.trim().length >= 3 ? "" : "Podaj temat zapytania.";
    },
    "cf-message": function (v) {
      return v.trim().length >= 10 ? "" : "Podaj wiadomość (min. 10 znaków).";
    }
  };

  function validateField(id) {
    var input = document.getElementById(id);
    var errEl = input.parentElement.querySelector("p.form-error");
    var msg = validators[id](input.value);
    input.classList.toggle("invalid", msg !== "");
    errEl.textContent = msg;
    return msg === "";
  }

  Object.keys(validators).forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      validateField(id);
    });
  });

  contactForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    Object.keys(validators).forEach(function (id) {
      if (!validateField(id)) ok = false;
    });

    if (!ok) {
      formNote.textContent = "";
      return;
    }

    formNote.textContent =
      "Dziękujemy za zapytanie! Odezwijemy się w najbliższym terminie.";
  });
})();
