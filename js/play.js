/* =========================================================
   Playground gallery
   Loads play/content.js, which calls playground([...]), and lays
   the pieces out in columns (3 on desktop — set by --cols in
   css/play.css). Each piece keeps its own shape and is dropped
   into whichever column is shortest, in list order, so the first
   items stay near the top.

   Pieces can be cropped (play-editor.html saves the crop in
   content.js; the file itself isn't touched). Clicking a frame shows
   the whole, uncropped piece: images open in js/lightbox.js, videos
   in a full-size player with sound, PDFs (pdf: "x.pdf" next to a
   picture of a page in src) open whole in the browser's PDF viewer. In the gallery videos play muted
   on a loop while they're on screen.
   ========================================================= */
(function () {
  "use strict";

  var BASE = "play/";
  var VIDEO = /\.(mp4|webm|mov|m4v|ogv)(\?|#|$)/i;
  var WAIT = 8000;   // give up waiting for a file's size after this long (ms)
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var grid = document.getElementById("play-grid");
  if (!grid) return;

  var tiles = [];      // { el, ready (Promise) } in list order
  var cols = [];
  var colCount = 0;

  // ---------- load the list ----------
  window.playground = function (items) {
    try { build(Array.isArray(items) ? items : []); }
    catch (e) { console.error(e); note("Something in play/content.js couldn't be read — check the browser console."); }
  };
  var s = document.createElement("script");
  s.src = BASE + "content.js";
  s.onerror = function () { note("Couldn't find play/content.js."); };
  document.head.appendChild(s);

  function note(text) {
    grid.innerHTML = "";
    var p = document.createElement("p");
    p.className = "play-note";
    p.textContent = text;
    grid.appendChild(p);
  }

  // ---------- build each piece ----------
  function build(items) {
    tiles = items
      .filter(function (it) { return it && !it.hidden; })
      .map(function (it, i) { return makeTile(typeof it === "string" ? { src: it } : it, i); });
    layout(true);
    window.addEventListener("resize", function () { layout(false); });
  }

  function path(src) {
    return /^(https?:|data:|blob:|\/)/.test(src) ? src : BASE + src;
  }
  function ratioOf(it) {
    var r = it.ratio;
    if (typeof r === "string" && r.indexOf("/") > 0) { var p = r.split("/"); r = parseFloat(p[0]) / parseFloat(p[1]); }
    if (it.width && it.height) r = it.width / it.height;
    return r > 0 ? r : 0;
  }
  // crop: { x, y, w, h } as fractions (0–1) of the whole picture, set in
  // play-editor.html. The file itself is never changed.
  function cropOf(it) {
    var c = it.crop;
    if (!c || !(c.w > 0) || !(c.h > 0)) return null;
    var x = Math.max(0, +c.x || 0), y = Math.max(0, +c.y || 0);
    var w = Math.min(c.w, 1 - x), h = Math.min(c.h, 1 - y);
    if (w >= 0.999 && h >= 0.999) return null;
    return { x: x, y: y, w: w, h: h };
  }

  function makeTile(it, i) {
    var fig = document.createElement("figure");
    fig.className = "play-tile";
    var crop = it.embed || !it.src ? null : cropOf(it);
    // with a crop, the shape comes from the file and the crop, not `ratio`
    var given = crop ? (it.width && it.height ? it.width / it.height : 0) : ratioOf(it);
    var media, ready;

    if (it.embed) {
      // live page, prototype or video player (YouTube, Vimeo, Figma, CodePen…)
      media = document.createElement("iframe");
      media.src = it.embed;
      media.title = it.title || it.alt || "Embedded piece";
      media.loading = "lazy";
      media.allow = "autoplay; fullscreen; picture-in-picture";
      media.allowFullscreen = true;
      ready = Promise.resolve(given || 16 / 9);
    } else if (!it.src) {
      // placeholder while drafting: { src: "", ratio: "4/5" }
      media = document.createElement("div");
      media.className = "play-tile__ph";
      if (it.label) media.textContent = it.label;
      ready = Promise.resolve(given || 420 / 239);
    } else if (VIDEO.test(it.src) || it.type === "video") {
      media = document.createElement("video");
      media.muted = true;
      media.defaultMuted = true;
      media.loop = it.loop !== false;
      media.playsInline = true;
      media.preload = "metadata";
      media.setAttribute("muted", "");
      media.setAttribute("playsinline", "");
      if (it.poster) media.poster = path(it.poster);
      if (it.alt) media.setAttribute("aria-label", it.alt);
      if (reduceMotion || it.controls) media.controls = true;
      media.src = path(it.src);
      ready = sizeOf(media, given, "loadedmetadata", function () {
        return media.videoWidth ? media.videoWidth / media.videoHeight : 0;
      });
    } else {
      media = document.createElement("img");
      media.alt = it.alt || "";
      media.decoding = "async";
      media.src = path(it.src);
      ready = sizeOf(media, given, "load", function () {
        return media.naturalWidth ? media.naturalWidth / media.naturalHeight : 0;
      });
      if (!it.link && !it.pdf) fig.classList.add("play-tile--zoom");
    }

    // a missing file: show its name instead of a broken image
    media.addEventListener("error", function () {
      var ph = document.createElement("div");
      ph.className = "play-tile__ph";
      ph.textContent = media.tagName === "VIDEO" ? "Video unavailable" : "Missing: " + it.src;
      if (media.parentNode) media.parentNode.replaceChild(ph, media);
      fig.classList.remove("play-tile--zoom");
    });

    if (it.link) {
      var a = document.createElement("a");
      a.className = "play-tile__link";
      a.href = it.link;
      if (/^https?:/.test(it.link)) { a.target = "_blank"; a.rel = "noopener"; }
      a.setAttribute("aria-label", it.title || it.alt || it.caption || "Open link");
      a.appendChild(media);
      fig.appendChild(a);
    } else {
      fig.appendChild(media);
    }

    if (it.caption) {
      var cap = document.createElement("figcaption");
      cap.className = "play-tile__cap";
      cap.textContent = it.caption;
      fig.appendChild(cap);
    }

    var isVideo = media.tagName === "VIDEO";
    var tile = { el: fig, video: isVideo ? media : null };

    if (crop) {
      // the whole picture, scaled and shifted so only the crop shows in the frame
      fig.classList.add("play-tile--crop");
      media.style.width = (100 / crop.w) + "%";
      media.style.height = (100 / crop.h) + "%";
      media.style.left = (-100 * crop.x / crop.w) + "%";
      media.style.top = (-100 * crop.y / crop.h) + "%";
    }

    // PDFs: the tile is a picture of a page; a small tag says it's a PDF
    if (it.pdf) {
      var tag = document.createElement("span");
      tag.className = "play-tile__tag";
      tag.textContent = "PDF";
      tag.setAttribute("aria-hidden", "true");
      fig.appendChild(tag);
    }

    // videos and PDFs: click the frame to see the whole thing
    if ((isVideo || it.pdf) && !it.link) {
      var kind = isVideo ? "video" : "pdf";
      fig.classList.add("play-tile--" + kind, "is-zoomable");
      fig.tabIndex = 0;
      fig.setAttribute("role", "button");
      fig.setAttribute("aria-label", (isVideo ? "Play full video" : "Open PDF") + (it.alt ? ": " + it.alt : ""));
      fig.addEventListener("click", function () {
        openViewer(kind, path(isVideo ? it.src : it.pdf), it.caption || it.alt || "", fig, path(it.src));
      });
      fig.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fig.click(); }
      });
    }

    tile.ready = ready.then(function (r) {
      var shape = (r || 1) * (crop ? crop.w / crop.h : 1);
      fig.style.aspectRatio = String(shape);
      return shape;
    });
    return tile;
  }

  // ---------- full video / PDF viewer ----------
  var viewer = null;
  function openViewer(kind, src, text, opener, picture) {
    if (!viewer) {
      viewer = document.createElement("dialog");
      viewer.className = "lb play-vid";
      viewer.innerHTML =
        '<div class="lb__stage play-vid__stage"></div>' +
        '<button class="lb__round lb__close" type="button" aria-label="Close">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
        "</button>" +
        '<div class="lb__bottom"><p class="lb__caption"></p>' +
          '<a class="play-vid__open" target="_blank" rel="noopener">Open in a new tab</a></div>';
      document.body.appendChild(viewer);
      viewer.querySelector(".lb__close").addEventListener("click", function () { viewer.close(); });
      viewer.querySelector(".play-vid__stage").addEventListener("click", function (e) {
        if (e.target === e.currentTarget) viewer.close();   // click the dark area to close
      });
      viewer.addEventListener("close", function () {
        var v = viewer.querySelector("video");
        if (v) { v.pause(); v.removeAttribute("src"); v.load(); }
        viewer.querySelector(".play-vid__stage").innerHTML = "";
        document.documentElement.classList.remove("lb-open");
        if (viewer._opener && document.contains(viewer._opener)) viewer._opener.focus({ preventScroll: true });
      });
    }
    var stage = viewer.querySelector(".play-vid__stage");
    var m;
    if (kind === "pdf" && navigator.pdfViewerEnabled !== false) {
      m = document.createElement("iframe");
      m.className = "play-vid__pdf";
      m.title = text || "PDF";
      m.src = src;
    } else if (kind === "pdf") {
      // no built-in PDF viewer (e.g. some phones): show the whole page picture,
      // with the PDF a tap away
      m = document.createElement("img");
      m.className = "play-vid__page";
      m.alt = text || "";
      m.src = picture;
    } else {
      m = document.createElement("video");
      m.className = "play-vid__video";
      m.controls = true;
      m.playsInline = true;
      m.src = src;
    }
    stage.innerHTML = "";
    stage.appendChild(m);
    viewer.setAttribute("aria-label", kind === "pdf" ? "PDF viewer" : "Video viewer");
    viewer.querySelector(".lb__caption").textContent = text;
    var open = viewer.querySelector(".play-vid__open");
    open.href = src;
    open.hidden = kind !== "pdf";
    viewer._opener = opener;
    document.documentElement.classList.add("lb-open");
    viewer.showModal();
    if (kind === "video") { var p = m.play(); if (p && p.catch) p.catch(function () {}); }
  }

  // Resolve with the piece's width ÷ height as soon as the browser knows
  // it (before the whole file has downloaded), or the ratio given in
  // content.js, or square if it never loads.
  function sizeOf(el, given, evt, read) {
    if (given) return Promise.resolve(given);
    return new Promise(function (done) {
      var finished = false, start = Date.now();
      function finish(r) { if (!finished) { finished = true; done(r || 1); } }
      el.addEventListener(evt, function () { finish(read()); });
      el.addEventListener("error", function () { finish(1); });
      (function poll() {
        if (finished) return;
        var r = read();
        if (r) return finish(r);
        if (Date.now() - start > WAIT) return finish(1);
        setTimeout(poll, 50);
      })();
    });
  }

  // ---------- columns ----------
  function wantedCols() {
    var n = parseInt(getComputedStyle(grid).getPropertyValue("--cols"), 10);
    return n > 0 ? n : 3;
  }

  function layout(first) {
    var n = wantedCols();
    if (!first && n === colCount) return;
    colCount = n;

    grid.innerHTML = "";
    cols = [];
    for (var c = 0; c < n; c++) {
      var col = document.createElement("div");
      col.className = "play-col";
      grid.appendChild(col);
      cols.push(col);
    }

    // place in list order, each once its shape is known
    var run = (layout.run = {});
    tiles.reduce(function (prev, t) {
      return prev.then(function () { return t.ready; }).then(function () {
        if (layout.run !== run) return;      // a newer layout took over
        shortest().appendChild(t.el);
        requestAnimationFrame(function () { t.el.classList.add("is-in"); });
        if (t.video) watch(t.video);
      });
    }, Promise.resolve());
  }

  function shortest() {
    var best = cols[0];
    for (var i = 1; i < cols.length; i++) {
      if (cols[i].offsetHeight < best.offsetHeight - 1) best = cols[i];
    }
    return best;
  }

  // ---------- videos play only while on screen ----------
  var io = "IntersectionObserver" in window && !reduceMotion
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          else v.pause();
        });
      }, { rootMargin: "200px 0px" })
    : null;
  function watch(v) { if (io) { io.unobserve(v); io.observe(v); } }
})();
