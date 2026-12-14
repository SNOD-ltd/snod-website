// SNOD — small site behaviours: sticky header border, mobile menu, scroll reveal.
(function () {
  var header = document.querySelector(".site-header");
  var onScroll = function () { if (header) header.classList.toggle("scrolled", window.scrollY > 8); };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var btn = document.querySelector(".menu-btn");
  if (btn) {
    btn.addEventListener("click", function () {
      var open = document.body.classList.toggle("menu-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    var closeMenu = function () {
      document.body.classList.remove("menu-open");
      btn.setAttribute("aria-expanded", "false");
    };
    document.querySelectorAll(".nav a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) { closeMenu(); btn.focus(); }
    });
  }

  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Pre-select a room on the enquiry form from ?room=compact etc. (any letter case)
  var params = new URLSearchParams(window.location.search);
  var clean = function (k) { return (params.get(k) || "").trim(); };
  var room = clean("room").toLowerCase();
  var sel = document.querySelector('select[name="room"]');
  if (room && sel) {
    Array.prototype.forEach.call(sel.options, function (o) { if (o.value.toLowerCase().indexOf(room) === 0) sel.value = o.value; });
  }
  // Carry a design from the 3D page into the enquiry
  var cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
  ["cladding", "frame", "extras"].forEach(function (k) {
    var input = document.querySelector('input[name="' + k + '"]');
    if (input && clean(k)) input.value = clean(k);
  });
  var note = document.getElementById("design-note");
  if (note && (clean("cladding") || clean("frame") || clean("extras"))) {
    var names = { compact: "The Compact", classic: "The Classic", grand: "The Grand", custom: "A custom size" };
    var parts = [names[room] || "Your room"];
    if (clean("cladding")) parts.push(cap(clean("cladding")) + " cladding");
    if (clean("frame")) parts.push(cap(clean("frame")) + " frames");
    if (clean("extras")) parts.push("Extras: " + clean("extras"));
    note.textContent = "";
    var strong = document.createElement("strong");
    strong.textContent = "Your design: ";
    note.appendChild(strong);
    note.appendChild(document.createTextNode(parts.join(" · ")));
    note.hidden = false;
  }
})();

// "Why Snod" video: load only when near the screen, autoplay muted, tap for sound.
(function () {
  var fig = document.querySelector(".why-video");
  if (!fig) return;
  var v = fig.querySelector("video");
  var b = fig.querySelector(".why-sound");
  var label = b.querySelector(".why-sound-text");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    v.src = v.getAttribute("data-src");
    v.preload = "auto";
    if (!reduce) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { load(); if (!reduce && v.paused && v.muted) v.play().catch(function () {}); }
        else if (loaded && v.muted) { v.pause(); }
      });
    }, { rootMargin: "200px 0px" });
    io.observe(fig);
  } else { load(); }
  b.addEventListener("click", function () {
    load();
    if (v.muted) {
      v.muted = false; v.currentTime = 0; v.loop = false;
      v.play().catch(function () {});
      b.setAttribute("aria-pressed", "true"); label.textContent = "Sound on";
    } else {
      v.muted = true; v.loop = true;
      b.setAttribute("aria-pressed", "false"); label.textContent = "Tap for sound";
    }
  });
  v.addEventListener("ended", function () {
    v.muted = true; v.loop = true; v.play().catch(function () {});
    b.setAttribute("aria-pressed", "false"); label.textContent = "Tap for sound";
  });
})();

// Background videos further down a page (data-lazy): load only when near the screen,
// play muted while visible, pause when scrolled away. Poster only if the visitor prefers less motion.
(function () {
  var vids = document.querySelectorAll("video[data-lazy]");
  if (!vids.length) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  var load = function (v) {
    if (v.dataset.loaded) return;
    v.dataset.loaded = "1";
    v.querySelectorAll("source[data-src]").forEach(function (src) { src.src = src.getAttribute("data-src"); });
    v.load();
  };
  if (!("IntersectionObserver" in window)) { vids.forEach(function (v) { load(v); v.play().catch(function () {}); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { load(v); var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (v.dataset.loaded) { v.pause(); }
    });
  }, { rootMargin: "200px 0px" });
  vids.forEach(function (v) { io.observe(v); });
})();
