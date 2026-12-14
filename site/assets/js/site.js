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
    document.querySelectorAll(".nav a").forEach(function (a) {
      a.addEventListener("click", function () {
        document.body.classList.remove("menu-open");
        btn.setAttribute("aria-expanded", "false");
      });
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

  // Pre-select a room on the enquiry form from ?room=compact etc.
  var params = new URLSearchParams(window.location.search);
  var room = params.get("room");
  if (room) {
    var sel = document.querySelector('select[name="room"]');
    if (sel) {
      Array.prototype.forEach.call(sel.options, function (o) { if (o.value.toLowerCase().indexOf(room) === 0) sel.value = o.value; });
    }
  }
  // Carry a design from the 3D page into the enquiry
  var parts = [];
  ["cladding", "frame", "extras"].forEach(function (k) {
    var v = params.get(k);
    var input = document.querySelector('input[name="' + k + '"]');
    if (v && input) { input.value = v; }
  });
  var note = document.getElementById("design-note");
  if (note && params.get("cladding")) {
    var names = { compact: "The Compact", classic: "The Classic", grand: "The Grand" };
    parts.push(names[room] || "Your room");
    parts.push(params.get("cladding") + " cladding");
    parts.push(params.get("frame") + " frames");
    if (params.get("extras")) parts.push("Extras: " + params.get("extras"));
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
