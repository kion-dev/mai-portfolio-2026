/* =========================================================
   Playground gallery
   Loads play/content.js, which calls playground([...]), and lays
   the pieces out in columns (3 on desktop — set by --cols in
   css/play.css). Each piece keeps its own shape and is dropped
   into whichever column is shortest, in list order, so the first
   items stay near the top.

   Images open full screen (js/lightbox.js). Videos play muted
   and on a loop while they're on screen.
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

  function makeTile(it, i) {
    var fig = document.createElement("figure");
    fig.className = "play-tile";
    var given = ratioOf(it);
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
      if (!it.link) fig.classList.add("play-tile--zoom");
    }

    // a missing file: show its name instead of a broken image
    media.addEventListener("error", function () {
      var ph = document.createElement("div");
      ph.className = "play-tile__ph";
      ph.textContent = "Missing: " + it.src;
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

    var tile = { el: fig, video: media.tagName === "VIDEO" ? media : null };
    tile.ready = ready.then(function (r) {
      fig.style.aspectRatio = String(r || 1);
      return r;
    });
    return tile;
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
