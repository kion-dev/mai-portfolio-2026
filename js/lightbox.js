/* =========================================================
   Image lightbox — case-study images open full screen and zoom.

   Opening:  click / tap an image, or Tab to it and press Enter.
   Zooming:  scroll or pinch (zooms where you point), − / + buttons,
             + / − keys, or click the image to jump in there.
             0 or the % button fits it back to the screen.
   Moving:   drag while zoomed (two-finger scroll on a trackpad too).
   Browsing: ← / → arrows or keys go through every image on the page.
   Closing:  Esc, ×, or click the dark background.

   Works on any image matching SELECTOR, including ones the page adds
   later (case-study.js draws the content after the page loads).
   ========================================================= */
(function () {
  "use strict";

  // which images open full screen; a page can set its own with
  // <script src="js/lightbox.js" data-selector="…"> (play.html does)
  var SELECTOR = (document.currentScript && document.currentScript.getAttribute("data-selector")) || ".cs-figure .cs-media img";
  var CLICK_ZOOM = 2.5;      // how far a click on the image zooms in
  var MIN_MAX_ZOOM = 3;      // you can always zoom to at least 3x the fitted size…
  var DETAIL_ZOOM = 2;       // …or to 2x the file's real pixels, whichever is more
  var EDGE = { x: 84, top: 72, bottom: 96 };   // room kept for the buttons

  var ICONS = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 12h12"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 12h12M12 6v12"/></svg>'
  };

  // ---------- build the viewer once ----------
  var dlg = document.createElement("dialog");
  dlg.className = "lb";
  dlg.setAttribute("aria-label", "Image viewer");
  dlg.innerHTML =
    '<div class="lb__stage"><img class="lb__img" alt="" draggable="false"></div>' +
    '<button class="lb__round lb__close" type="button" aria-label="Close">' + ICONS.close + "</button>" +
    '<button class="lb__round lb__prev" type="button" aria-label="Previous image">' + ICONS.prev + "</button>" +
    '<button class="lb__round lb__next" type="button" aria-label="Next image">' + ICONS.prev + "</button>" +
    '<div class="lb__bottom">' +
      '<p class="lb__caption" aria-live="polite"></p>' +
      '<div class="lb__bar">' +
        '<span class="lb__count"></span>' +
        '<button type="button" class="lb__out" aria-label="Zoom out">' + ICONS.minus + "</button>" +
        '<button type="button" class="lb__level" aria-label="Fit to screen">Fit</button>' +
        '<button type="button" class="lb__in" aria-label="Zoom in">' + ICONS.plus + "</button>" +
      "</div>" +
    "</div>";
  document.body.appendChild(dlg);

  var stage = dlg.querySelector(".lb__stage");
  var img = dlg.querySelector(".lb__img");
  var caption = dlg.querySelector(".lb__caption");
  var count = dlg.querySelector(".lb__count");
  var prevBtn = dlg.querySelector(".lb__prev"), nextBtn = dlg.querySelector(".lb__next");
  var outBtn = dlg.querySelector(".lb__out"), inBtn = dlg.querySelector(".lb__in"), levelBtn = dlg.querySelector(".lb__level");

  var list = [], index = 0, opener = null;
  var fitW = 0, fitH = 0, maxS = MIN_MAX_ZOOM;
  var s = 1, x = 0, y = 0;   // zoom (1 = fitted to screen) and pan offset in px

  // ---------- page images ----------
  function images() {
    return Array.prototype.slice.call(document.querySelectorAll(SELECTOR));
  }
  function upgrade() {
    images().forEach(function (im) {
      if (im.dataset.lb) return;
      im.dataset.lb = "1";
      im.tabIndex = 0;
      im.setAttribute("role", "button");
      im.setAttribute("aria-label", "Open image" + (im.alt ? ": " + im.alt : "") + " (zoomable)");
      if (im.parentElement) im.parentElement.classList.add("is-zoomable");
    });
  }
  new MutationObserver(upgrade).observe(document.body, { childList: true, subtree: true });
  upgrade();

  document.addEventListener("click", function (e) {
    var im = e.target.closest && e.target.closest(SELECTOR);
    if (im && !dlg.contains(im)) { e.preventDefault(); open(im); }
  });
  document.addEventListener("keydown", function (e) {
    var im = document.activeElement;
    if ((e.key === "Enter" || e.key === " ") && im && im.matches && im.matches(SELECTOR)) {
      e.preventDefault(); open(im);
    }
  });

  function captionFor(im) {
    var fig = im.closest("figure");
    var cap = fig && fig.querySelector("figcaption");
    return (cap && cap.textContent.trim()) || im.alt || "";
  }

  // ---------- open / close / browse ----------
  function open(im) {
    list = images();
    index = Math.max(0, list.indexOf(im));
    opener = im;
    document.documentElement.classList.add("lb-open");
    if (!dlg.open) dlg.showModal();
    show(index);
  }
  function close() { if (dlg.open) dlg.close(); }
  dlg.addEventListener("close", function () {
    document.documentElement.classList.remove("lb-open");
    img.removeAttribute("src");
    if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
  });

  function show(i) {
    index = (i + list.length) % list.length;
    var im = list[index];
    dlg.classList.add("is-loading");
    img.alt = im.alt || "";
    img.onload = function () { dlg.classList.remove("is-loading"); fit(); };
    img.src = im.currentSrc || im.src;
    if (img.complete && img.naturalWidth) { dlg.classList.remove("is-loading"); fit(); }
    caption.textContent = captionFor(im);
    count.textContent = list.length > 1 ? (index + 1) + " / " + list.length : "";
    var multi = list.length > 1;
    prevBtn.hidden = nextBtn.hidden = !multi;
  }

  // size the image to fit the screen (never blown up past its real size)
  function fit() {
    var nw = img.naturalWidth || 1, nh = img.naturalHeight || 1;
    var aw = Math.max(80, window.innerWidth - EDGE.x * (window.innerWidth > 600 ? 2 : 0.4));
    var ah = Math.max(80, window.innerHeight - EDGE.top - EDGE.bottom);
    var k = Math.min(aw / nw, ah / nh, 1);
    fitW = nw * k; fitH = nh * k;
    img.style.width = fitW + "px";
    img.style.height = fitH + "px";
    img.style.marginLeft = -fitW / 2 + "px";
    img.style.marginTop = (-fitH / 2 + (EDGE.top - EDGE.bottom) / 2) + "px";
    maxS = Math.max(MIN_MAX_ZOOM, (nw / fitW) * DETAIL_ZOOM);
    set(1, 0, 0, false);
  }
  window.addEventListener("resize", function () { if (dlg.open) fit(); });

  // ---------- zoom & pan ----------
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }
  function limits() {
    return {
      x: Math.max(0, (fitW * s - window.innerWidth) / 2 + 40),
      y: Math.max(0, (fitH * s - window.innerHeight) / 2 + 40)
    };
  }
  function set(ns, nx, ny, animate) {
    s = clamp(ns, 1, maxS);
    if (s === 1) { nx = 0; ny = 0; }
    var lim = limits();
    x = clamp(nx, -lim.x, lim.x);
    y = clamp(ny, -lim.y, lim.y);
    dlg.classList.toggle("is-animating", !!animate);
    img.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")";
    dlg.classList.toggle("is-zoomed", s > 1.001);
    levelBtn.textContent = s > 1.001 ? Math.round(s * 100) + "%" : "Fit";
    outBtn.disabled = s <= 1.001;
    inBtn.disabled = s >= maxS - 0.001;
  }
  // where the image's centre sits when it isn't panned
  function centre() {
    return { x: window.innerWidth / 2, y: window.innerHeight / 2 + (EDGE.top - EDGE.bottom) / 2 };
  }
  // zoom from a starting state to ns, keeping the screen point (cx, cy) under the same spot,
  // then shift by (dx, dy)
  function zoomFrom(base, ns, cx, cy, dx, dy, animate) {
    ns = clamp(ns, 1, maxS);
    var c = centre(), px = cx - c.x, py = cy - c.y;
    set(ns, px - (px - base.x) * (ns / base.s) + (dx || 0), py - (py - base.y) * (ns / base.s) + (dy || 0), animate);
  }
  function zoomAt(ns, cx, cy, animate) { zoomFrom({ s: s, x: x, y: y }, ns, cx, cy, 0, 0, animate); }
  function zoomCentre(ns) { zoomAt(ns, window.innerWidth / 2, window.innerHeight / 2, true); }

  inBtn.addEventListener("click", function () { zoomCentre(s * 1.6); });
  outBtn.addEventListener("click", function () { zoomCentre(s / 1.6); });
  levelBtn.addEventListener("click", function () { set(1, 0, 0, true); });
  dlg.querySelector(".lb__close").addEventListener("click", close);
  prevBtn.addEventListener("click", function () { show(index - 1); });
  nextBtn.addEventListener("click", function () { show(index + 1); });

  dlg.addEventListener("keydown", function (e) {
    if (e.target.tagName === "BUTTON" && (e.key === "Enter" || e.key === " ")) return;
    switch (e.key) {
      case "ArrowLeft": if (list.length > 1) { e.preventDefault(); show(index - 1); } break;
      case "ArrowRight": if (list.length > 1) { e.preventDefault(); show(index + 1); } break;
      case "+": case "=": e.preventDefault(); zoomCentre(s * 1.6); break;
      case "-": case "_": e.preventDefault(); zoomCentre(s / 1.6); break;
      case "0": e.preventDefault(); set(1, 0, 0, true); break;
    }
  });

  // wheel: pinch (ctrl+wheel) or a mouse wheel zooms; trackpad scrolling pans when zoomed
  stage.addEventListener("wheel", function (e) {
    e.preventDefault();
    var mouseWheel = e.deltaMode === 1 || (e.deltaX === 0 && Math.abs(e.deltaY) >= 40 && e.deltaY % 1 === 0);
    if (e.ctrlKey || mouseWheel || s <= 1.001) {
      var dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(s * Math.exp(-dy * (e.ctrlKey ? 0.01 : 0.0025)), e.clientX, e.clientY, false);
    } else {
      set(s, x - e.deltaX, y - e.deltaY, false);
    }
  }, { passive: false });

  // pointers: drag to pan, two fingers to pinch, a tap/click to zoom in or out
  var pts = new Map(), start = null, moved = false;
  function snapshot() {
    var p = Array.from(pts.values());
    var c = p.length > 1
      ? { cx: (p[0].x + p[1].x) / 2, cy: (p[0].y + p[1].y) / 2, d: Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) }
      : { cx: p[0].x, cy: p[0].y, d: 0 };
    return { n: p.length, cx: c.cx, cy: c.cy, d: c.d, s: s, x: x, y: y };
  }
  stage.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    stage.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    start = snapshot();
    if (pts.size === 1) { moved = false; start.onImage = e.target === img; start.t = Date.now(); }
    else moved = true;
  });
  stage.addEventListener("pointermove", function (e) {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    var now = snapshot();
    if (now.n !== start.n) { start = Object.assign(now, { onImage: start.onImage, t: start.t }); return; }
    if (Math.hypot(now.cx - start.cx, now.cy - start.cy) > 4 || now.n > 1) moved = true;
    if (!moved) return;
    if (now.n > 1 && start.d > 0) {
      // pinch: scale around the fingers' midpoint and follow it as it moves
      zoomFrom(start, start.s * now.d / start.d, start.cx, start.cy, now.cx - start.cx, now.cy - start.cy, false);
    } else if (s > 1.001) {
      dlg.classList.add("is-dragging");
      set(s, start.x + (now.cx - start.cx), start.y + (now.cy - start.cy), false);
    }
  });
  function up(e) {
    if (!pts.has(e.pointerId)) return;
    pts.delete(e.pointerId);
    dlg.classList.remove("is-dragging");
    if (pts.size) { start = snapshot(); return; }
    if (moved || e.type === "pointercancel") return;
    // a tap / click
    if (start.onImage) {
      if (s > 1.001) set(1, 0, 0, true);
      else zoomAt(Math.min(CLICK_ZOOM, maxS), e.clientX, e.clientY, true);
    } else if (s <= 1.001) {
      close();
    } else {
      set(1, 0, 0, true);
    }
  }
  stage.addEventListener("pointerup", up);
  stage.addEventListener("pointercancel", up);
})();
