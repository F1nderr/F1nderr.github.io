/* ============================================================
   JDM Christmas Advent Calendar — behaviour
   Vanilla JS. No dependencies.
   ============================================================ */
(function () {
  "use strict";

  var CARS = window.CARS || [];
  var STORE_KEY = "jdm-advent-opened-v1";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- opened-state storage ---------- */

  function loadOpened() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (n) { return typeof n === "number"; }) : [];
    } catch (e) {
      return [];
    }
  }

  function saveOpened(list) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(list));
    } catch (e) { /* storage unavailable (private mode etc.) — page still works */ }
  }

  var opened = loadOpened();
  function isOpened(day) { return opened.indexOf(day) !== -1; }
  function markOpened(day) {
    if (!isOpened(day)) {
      opened.push(day);
      saveOpened(opened);
    }
  }

  /* ---------- DOM refs ---------- */

  var grid = document.getElementById("grid");
  var counterOpen = document.getElementById("counter-open");
  var counterFill = document.getElementById("counter-fill");
  var modal = document.getElementById("modal");
  var modalPanel = modal.querySelector(".modal-panel");
  var modalClose = document.getElementById("modal-close");
  var modalImg = document.getElementById("modal-img");
  var modalFigure = modal.querySelector(".modal-figure");
  var modalDay = document.getElementById("modal-day");
  var modalTitle = document.getElementById("modal-title");
  var modalGen = document.getElementById("modal-gen");
  var modalSpecs = document.getElementById("modal-specs");
  var modalFact = document.getElementById("modal-fact");
  var modalCredit = document.getElementById("modal-credit");
  var creditsList = document.getElementById("credits-list");

  /* ---------- build the calendar ---------- */

  function buildGrid() {
    var frag = document.createDocumentFragment();

    CARS.forEach(function (car) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "door";
      btn.dataset.day = String(car.day);
      btn.setAttribute("aria-label", "Otwórz drzwi " + car.day + ": " + car.name + " " + car.gen);

      var inner = document.createElement("span");
      inner.className = "door-inner";

      var back = document.createElement("span");
      back.className = "door-back";
      var img = document.createElement("img");
      img.src = car.img;
      img.alt = car.alt;
      img.loading = "lazy";
      img.decoding = "async";
      var name = document.createElement("span");
      name.className = "door-name";
      name.textContent = car.name + " " + car.gen;
      back.appendChild(img);
      back.appendChild(name);

      var face = document.createElement("span");
      face.className = "door-face";
      var ribbon = document.createElement("span");
      ribbon.className = "door-ribbon";
      ribbon.setAttribute("aria-hidden", "true");
      var bow = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      bow.setAttribute("class", "door-bow");
      bow.setAttribute("viewBox", "0 0 48 24");
      bow.setAttribute("aria-hidden", "true");
      bow.innerHTML =
        '<path d="M20 12 L6 5 Q4 12 6 19 Z" fill="#8c2433" stroke="#d4af37" stroke-width="1.2"/>' +
        '<path d="M28 12 L42 5 Q44 12 42 19 Z" fill="#8c2433" stroke="#d4af37" stroke-width="1.2"/>' +
        '<path d="M22 14 L17 23 M26 14 L31 23" stroke="#8c2433" stroke-width="2.4" stroke-linecap="round"/>' +
        '<circle cx="24" cy="12" r="4" fill="#6d1a24" stroke="#f0d78c" stroke-width="1.2"/>';
      var num = document.createElement("span");
      num.className = "door-num";
      num.textContent = String(car.day);
      face.appendChild(ribbon);
      face.appendChild(bow);
      face.appendChild(num);

      var badge = document.createElement("span");
      badge.className = "door-badge";
      badge.textContent = "★";
      badge.setAttribute("aria-hidden", "true");

      inner.appendChild(back);
      inner.appendChild(face);
      inner.appendChild(badge);
      btn.appendChild(inner);

      if (isOpened(car.day)) btn.classList.add("is-opened");

      btn.addEventListener("click", function () { openDoor(car, btn); });

      frag.appendChild(btn);
    });

    grid.appendChild(frag);
    updateCounter();
  }

  function openDoor(car, btn) {
    var firstTime = !isOpened(car.day);
    if (firstTime) {
      markOpened(car.day);
      btn.classList.add("is-opened");
      updateCounter();
      // let the door swing open before the modal arrives
      if (!reduceMotion) {
        setTimeout(function () { openModal(car); }, 620);
        return;
      }
    }
    openModal(car);
  }

  function updateCounter() {
    counterOpen.textContent = String(opened.length);
    counterFill.style.width = (opened.length / 24 * 100) + "%";
  }

  /* ---------- modal ---------- */

  var lastFocused = null;
  var closeTimer = null;

  function openModal(car) {
    lastFocused = document.activeElement;
    clearTimeout(closeTimer);

    modalImg.src = car.img;
    modalImg.alt = car.alt;
    modalFigure.classList.remove("zoomed");
    modalDay.textContent = "Dzień " + car.day;
    modalTitle.textContent = car.name;
    modalGen.textContent = car.gen;

    modalSpecs.textContent = "";
    [car.years, car.engine, car.drivetrain].forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      modalSpecs.appendChild(li);
    });

    modalFact.textContent = car.fact;

    modalCredit.textContent = "";
    var creditText = document.createTextNode("Fotograf: " + car.credit.author + " · ");
    var licLink = document.createElement("a");
    licLink.href = car.credit.url;
    licLink.target = "_blank";
    licLink.rel = "noopener noreferrer";
    licLink.textContent = car.credit.license;
    var srcLink = document.createElement("a");
    srcLink.href = car.credit.source;
    srcLink.target = "_blank";
    srcLink.rel = "noopener noreferrer";
    srcLink.textContent = " (źródło)";
    modalCredit.appendChild(creditText);
    modalCredit.appendChild(licLink);
    modalCredit.appendChild(srcLink);

    modal.hidden = false;
    // force a frame so the transition runs
    void modalPanel.offsetWidth;
    modal.classList.add("is-visible");
    document.body.style.overflow = "hidden";
    modalClose.focus();
  }

  function closeModal() {
    modal.classList.remove("is-visible");
    document.body.style.overflow = "";
    closeTimer = setTimeout(function () {
      modal.hidden = true;
      modalImg.src = "";
    }, reduceMotion ? 0 : 320);
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  modalClose.addEventListener("click", closeModal);
  modal.querySelector("[data-close]").addEventListener("click", closeModal);

  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") { closeModal(); return; }
    if (e.key === "Tab") trapFocus(e);
  });

  function trapFocus(e) {
    var focusables = modalPanel.querySelectorAll(
      'button, [href], img[tabindex], [tabindex]:not([tabindex="-1"])'
    );
    var list = Array.prototype.filter.call(focusables, function (el) {
      return el.offsetParent !== null || el === document.activeElement;
    });
    if (!list.length) return;
    var first = list[0];
    var last = list[list.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  /* photo zoom */
  modalFigure.addEventListener("click", function () {
    modalFigure.classList.toggle("zoomed");
  });

  /* ---------- footer credits ---------- */

  function buildCredits() {
    var frag = document.createDocumentFragment();
    CARS.forEach(function (car) {
      var li = document.createElement("li");
      li.textContent = car.day + ". " + car.name + " " + car.gen + " — ";
      var a = document.createElement("a");
      a.href = car.credit.source;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = car.credit.author + ", " + car.credit.license;
      li.appendChild(a);
      li.appendChild(document.createTextNode("."));
      frag.appendChild(li);
    });
    creditsList.appendChild(frag);
  }

  /* ---------- snow ---------- */

  function initSnow() {
    var canvas = document.getElementById("snow");
    var ctx = canvas.getContext("2d");
    var flakes = [];
    var w = 0, h = 0, dpr = 1;
    var rafId = null;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeFlakes() {
      flakes = [];
      var count = Math.round(Math.min(140, Math.max(50, w / 12)));
      for (var i = 0; i < count; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 0.8 + Math.random() * 2.2,
          vy: 0.35 + Math.random() * 0.8,
          vx: -0.25 + Math.random() * 0.5,
          sway: Math.random() * Math.PI * 2,
          swaySpeed: 0.004 + Math.random() * 0.012,
          o: 0.35 + Math.random() * 0.55
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#ffffff";
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        ctx.globalAlpha = f.o;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    function step() {
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i];
        f.sway += f.swaySpeed;
        f.x += f.vx + Math.sin(f.sway) * 0.4;
        f.y += f.vy;
        if (f.y - f.r > h) { f.y = -f.r; f.x = Math.random() * w; }
        if (f.x - f.r > w) f.x = -f.r;
        if (f.x + f.r < 0) f.x = w + f.r;
      }
      draw();
      rafId = requestAnimationFrame(step);
    }

    function start() {
      if (rafId === null && !document.hidden) rafId = requestAnimationFrame(step);
    }
    function stop() {
      if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; }
    }

    resize();
    makeFlakes();
    draw(); // one static frame even without motion

    if (!reduceMotion) {
      window.addEventListener("resize", function () {
        resize();
        makeFlakes();
        draw();
      });
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stop(); else start();
      });
      start();
    }
  }

  /* ---------- go ---------- */

  buildGrid();
  buildCredits();
  initSnow();
})();
